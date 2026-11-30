"""Parameter sweep for the Goblin-coverage policy, measured against a frozen bot.

Each candidate is the current bot.ts with a small, named edit. Variants are
played head-to-head over fixed seeds (both sides), so the only difference is
the edit. Selection runs on one seed block; the chosen variant must then be
confirmed on a block that was never used for selection.

Usage:
    python3 sweep_v5.py --baseline /tmp/v4.ts --select 0-71 --out results/
"""
import argparse
import concurrent.futures as cf
import os
import re
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
BOT = os.path.join(HERE, "..", "bot", "bot.ts")

RESULT = re.compile(
    r"^(grid|walls|spatial), (\d) (?:elf|elves)\s+\d+ nodes, seed (\d+): "
    r"A as Elf (\d+)/(\d+).*?, B as Elf (\d+)/(\d+).*? -> (A wins|B wins|a draw)$",
    re.M,
)


def variants(src):
    """name -> edited source. Every edit is a single, readable substitution."""
    out = {"v4": src}
    for penalty in (0, 3, 6, 10, 14):
        out[f"pen{penalty}"] = src.replace(
            "assigned[i] * 6", f"assigned[i] * {penalty}")
    out["walls_only"] = src.replace(
        '(mapKind === "walls" || mapKind === "spatial" && obs.elves.length >= 4)',
        '(mapKind === "walls")')
    out["all_multi"] = src.replace(
        '(mapKind === "walls" || mapKind === "spatial" && obs.elves.length >= 4)',
        "(obs.elves.length > 1)")
    out["spatial_any"] = src.replace(
        'mapKind === "spatial" && obs.elves.length >= 4',
        'mapKind === "spatial" && obs.elves.length >= 2')
    return out


def score(text):
    rows = RESULT.findall(text)
    wins = sum(r[-1] == "A wins" for r in rows)
    draws = sum(r[-1] == "a draw" for r in rows)
    losses = len(rows) - wins - draws
    ours = sum(int(r[3]) for r in rows)
    theirs = sum(int(r[5]) for r in rows)
    points = (wins + draws / 2) / len(rows) if rows else 0.0
    return dict(n=len(rows), wins=wins, draws=draws, losses=losses,
                points=points, ours=ours, theirs=theirs, forfeits=text.count("forfeited:"))


def run(name, src, baseline, seeds, exe):
    with tempfile.NamedTemporaryFile("w", suffix=".ts", delete=False) as f:
        f.write(src)
        path = f.name
    try:
        proc = subprocess.run(
            [sys.executable, "play.py", path, baseline, "--seeds", seeds],
            cwd=HERE, capture_output=True, text=True, timeout=3600)
        return name, score(proc.stdout + proc.stderr), path
    finally:
        os.unlink(path)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--baseline", required=True, help="frozen bot to beat")
    ap.add_argument("--select", default="0-71")
    ap.add_argument("--out", default=None)
    ap.add_argument("--jobs", type=int, default=3)
    args = ap.parse_args()

    src = open(BOT).read()
    cands = variants(src)
    os.makedirs(args.out, exist_ok=True) if args.out else None

    rows = []
    with cf.ThreadPoolExecutor(max_workers=args.jobs) as pool:
        futs = {pool.submit(run, n, s, args.baseline, args.select, None): n
                for n, s in cands.items()}
        for fut in cf.as_completed(futs):
            name, res, _ = fut.result()
            rows.append((name, res))
            print(f"{name:14s} n={res['n']:3d} W/D/L={res['wins']:2d}/{res['draws']:2d}/"
                  f"{res['losses']:2d} points={res['points']*100:5.1f}% "
                  f"delivered={res['ours']}/{res['theirs']} "
                  f"forfeits={res['forfeits']}", flush=True)

    rows.sort(key=lambda r: (-r[1]["points"], -(r[1]["ours"] - r[1]["theirs"])))
    print("\nranked:")
    for name, res in rows:
        print(f"  {name:14s} {res['points']*100:5.1f}%  margin {res['ours']-res['theirs']:+5d}")


if __name__ == "__main__":
    main()
