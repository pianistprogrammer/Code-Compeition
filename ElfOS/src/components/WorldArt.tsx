import { useId } from "react";
import { Landmark as Settlement } from "./AtlasArt";
export { AtlasTerrain as Terrain, Landmark as Settlement } from "./AtlasArt";

/** Original vector artwork; operational overlays and graph coordinates stay in WorldMap. */
export function Pine({
  x = 0,
  y = 0,
  scale = 1,
  variant = 0,
}: {
  x?: number;
  y?: number;
  scale?: number;
  variant?: number;
}) {
  return (
    <g
      transform={"translate(" + x + " " + y + ") scale(" + scale + ")"}
      aria-hidden="true"
    >
      <ellipse cy="17" rx="14" ry="4" fill="#132f3d" opacity=".2" />
      <path d="M0 8v17" stroke="#5d716e" strokeWidth="3" />
      <path
        d={
          variant % 2
            ? "M0-35L-9-13h4l-12 18h6l-11 15h41L9 5h6L5-13h4z"
            : "M0-28L-12-6h6L-19 12h9l-9 8h38l-9-8h9L6-6h6z"
        }
        fill={variant % 3 ? "#2c5559" : "#456b6c"}
      />
      <path
        d="M0-28L-10-9l10 4 9-4zM-6-3L-16 11l12 4 13-3-8-8z"
        fill="#c3dddd"
      />
      <path d="M0-24L1 17l15 2-8-10h7L5-6h5z" fill="#173c47" opacity=".45" />
      <path
        d="M-9-8L-1-13 7-8M-14 10L-2 5 9 11"
        stroke="#edf5e9"
        fill="none"
        strokeWidth="2"
      />
    </g>
  );
}
function Chalet({
  x = 0,
  y = 0,
  scale = 1,
  tint = "#ab7252",
}: {
  x?: number;
  y?: number;
  scale?: number;
  tint?: string;
}) {
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + scale + ")"}>
      <ellipse cy="17" rx="25" ry="7" fill="#183e49" opacity=".3" />
      <path d="M-21-6L0-17 22-6v26L0 29-21 18z" fill={tint} />
      <path d="M0-17L22-6v26L0 29z" fill="#704b43" />
      <path d="M-29-8L-4-33 28-12 0 0z" fill="#edf4e9" />
      <path d="M-4-29L24-11 0-3-24-9z" fill="#92b5b9" />
      <path d="M-26-7L0 4 28-9" stroke="#f7f8e8" strokeWidth="4" fill="none" />
      <path d="M12-27v-12h6v16" fill="#786d60" />
      <path
        d="M-16 0l7 3v9l-7-3zM5 5l7-2v9l-7 2zM-3 9l6 2v16l-6-2z"
        fill="#ffd98c"
      />
      <path d="M-12 1v10M8 4v9" stroke="#94704c" strokeWidth="1" />
    </g>
  );
}
export function PolarScene() {
  const uid = "hero" + useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 1400 440"
      preserveAspectRatio="xMidYMid slice"
      className="polar-scene"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={uid + "sky"} x2=".6" y2="1">
          <stop stopColor="#071e2b" />
          <stop offset=".6" stopColor="#123c49" />
          <stop offset="1" stopColor="#548889" />
        </linearGradient>
        <linearGradient id={uid + "aurora"} x2="0" y2="1">
          <stop stopColor="#8de3b4" stopOpacity="0" />
          <stop offset=".55" stopColor="#64c7ae" stopOpacity=".35" />
          <stop offset="1" stopColor="#a9efc5" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={uid + "light"}>
          <stop stopColor="#ffe3a0" stopOpacity=".45" />
          <stop offset="1" stopColor="#ffe3a0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1400" height="440" fill={"url(#" + uid + "sky)"} />
      <g className="aurora-ribbons" fill={"url(#" + uid + "aurora)"}>
        <path d="M180-70Q570 220 825 63T1440 29V163Q1081 72 866 172T180-30z" />
        <path
          d="M440-90Q692 110 953 10T1470 103V150Q1193-2 989 77T440-38z"
          opacity=".6"
        />
      </g>
      {Array.from({ length: 60 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 173 + 77) % 1400}
          cy={(i * 59 + 18) % 240}
          r={i % 9 === 0 ? 1.5 : 0.7}
          fill="#f4eac9"
          opacity={0.25 + (i % 5) * 0.12}
        />
      ))}
      <g transform="translate(1130 71)" fill="#fff0be">
        <path d="M0-15L3-3 15 0 3 3 0 15-3 3-15 0-3-3z" />
        <circle r="24" fill="none" stroke="#d8eac5" opacity=".15" />
      </g>
      <path
        d="M0 306L70 229 152 270 234 192 334 279 446 217 535 259 625 171 704 235 794 136 900 237 978 194 1095 249 1192 159 1260 229 1332 193 1400 259V440H0z"
        fill="#234b5d"
      />
      <path
        d="M543 278L625 171 704 235 794 136 900 237 978 194 1095 249 1192 159 1260 229 1332 193 1400 259V440H543z"
        fill="#527b84"
      />
      <path
        d="M625 171L576 236 615 218 641 239 641 203 680 220zM794 136L735 212 776 188 797 201 820 179 862 204zM1192 159L1140 215 1182 192 1201 207 1217 192z"
        fill="#b4d1cf"
      />
      <path
        d="M0 370Q270 254 466 336T840 310Q1125 242 1400 324V440H0z"
        fill="#73969b"
      />
      <path
        d="M0 404Q231 320 429 380T802 352Q1095 285 1400 383V440H0z"
        fill="#c2d7d1"
      />
      <ellipse
        cx="989"
        cy="365"
        rx="250"
        ry="100"
        fill={"url(#" + uid + "light)"}
      />
      {Array.from({ length: 23 }, (_, i) => (
        <Pine
          key={i}
          x={600 + i * 37}
          y={319 + Math.sin(i * 1.8) * 28}
          scale={0.8 + (i % 4) * 0.18}
          variant={i}
        />
      ))}
      <g transform="translate(1000 307) scale(1.35)">
        <Settlement
          node={{
            id: "hq",
            name: "",
            kind: "headquarters",
            x: 0,
            y: 0,
            caption: "",
          }}
        />
      </g>
      {[
        [775, 353, 0.85],
        [861, 388, 0.95],
        [1145, 359, 1],
        [1214, 385, 0.75],
        [679, 388, 0.7],
      ].map(([x, y, s], i) => (
        <g
          key={i}
          transform={"translate(" + x + " " + y + ") scale(" + s + ")"}
        >
          <Chalet tint={i % 2 ? "#916749" : "#b58b60"} />
        </g>
      ))}
      <path
        d="M933 345Q853 388 1090 447"
        fill="none"
        stroke="#f4e7c9"
        strokeWidth="13"
        opacity=".65"
      />
      {Array.from({ length: 10 }, (_, i) => (
        <Pine
          key={i}
          x={580 + i * 92}
          y={450 + (i % 2) * 8}
          scale={1.3 + (i % 3) * 0.3}
          variant={i}
        />
      ))}
    </svg>
  );
}
