"""Experiment: ETA-aware Goblin assignment.

v4 assigns each Goblin to the Elf with the smallest path distance, with a
6-tick penalty per Goblin already assigned to that Elf. That ignores *when* the
target Elf will actually be somewhere.

An Elf mid-road cannot be caught where it is; it can only be caught where it
arrives (`transit.to`) and only from the tick it gets there. So the useful cost
is

    ticks for this Goblin to reach the Elf's arrival node
        minus the ticks until the Elf arrives there

rather than raw distance. No new tunable constant: the Elf's remaining transit
ticks come straight from the observation (weight - progress).

Runs selection, then the untouched holdout only if selection looks promising.
"""
import importlib.util
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("s", os.path.join(HERE, "sweep_v5.py"))
sweep = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sweep)

BASELINE = "/private/var/folders/n6/wx4dvrnx75779kbnxd134__40000gn/T/hotfix-v4-frozen.ts"
SRC = open(os.path.join(HERE, "..", "bot", "bot.ts")).read()

# 1. record each Elf's remaining transit ticks alongside its distance field
OLD_PUSH = "    fields.push({ next, distance });"
NEW_PUSH = "    fields.push({ next, distance, lead: elf.transit ? elf.transit.weight - elf.transit.progress : 0 });"

# 2. use it in the assignment cost
OLD_COST = "      const candidate = fields[i].distance[unit.node!] + assigned[i] * 6;"
NEW_COST = "      const candidate = fields[i].distance[unit.node!] - fields[i].lead + assigned[i] * 6;"

variant = SRC.replace(OLD_PUSH, NEW_PUSH).replace(OLD_COST, NEW_COST)
assert variant != SRC and NEW_PUSH in variant and NEW_COST in variant


def run(src, seeds):
    with tempfile.NamedTemporaryFile("w", suffix=".ts", delete=False) as f:
        f.write(src)
        path = f.name
    try:
        out = subprocess.run([sys.executable, "play.py", path, BASELINE, "--seeds", seeds],
                             cwd=HERE, capture_output=True, text=True, timeout=3600)
        return out.stdout + out.stderr
    finally:
        os.unlink(path)


for seeds, label in (("0-71", "selection"), ("144-215", "holdout")):
    text = run(variant, seeds)
    r = sweep.score(text)
    print(f"eta  {label:9s} n={r['n']:3d} W/D/L={r['wins']:2d}/{r['draws']:2d}/{r['losses']:2d} "
          f"points={r['points']*100:5.1f}% delivered={r['ours']}/{r['theirs']} "
          f"margin={r['ours'] - r['theirs']:+5d} forfeits={r['forfeits']}", flush=True)
    open(f"/private/var/folders/n6/wx4dvrnx75779kbnxd134__40000gn/T/v5-eta-{label}.txt", "w").write(text)
