import { memo } from "react";
import type { Scenario, WorldNode } from "../../shared/schema";

/* Original atlas illustration. All positions are the existing graph coordinates.
   Snow is lit from the upper left; warm fronts and shaded right walls share one palette. */
function Windows({
  x = 0,
  y = 0,
  count = 3,
}: {
  x?: number;
  y?: number;
  count?: number;
}) {
  return (
    <g fill="#ffe4a1" stroke="#956747" strokeWidth=".8">
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={"translate(" + (x + i * 12) + " " + y + ")"}>
          <rect width="6" height="9" rx="1" />
          <path d="M3 0V9M0 4H6" />
        </g>
      ))}
    </g>
  );
}
function Cottage({
  x = 0,
  y = 0,
  scale = 1,
  tint = "#b27d59",
}: {
  x?: number;
  y?: number;
  scale?: number;
  tint?: string;
}) {
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + scale + ")"}>
      <path d="M-21 16L9 28 34 16 3 7Z" fill="#547a79" opacity=".2" />
      <path d="M-22-10L7-5V22L-22 15Z" fill={tint} />
      <path d="M7-5L26-16V12L7 22Z" fill="#795b4d" />
      <path d="M-27-11L-10-35 32-20 8-1Z" fill="#f5f3e5" />
      <path d="M-10-31L28-19 8-7-22-13Z" fill="#668b84" />
      <path
        d="M-27-11L8-1 32-20"
        stroke="#fcf8e9"
        strokeWidth="3"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M15-22V-38L21-36V-20" fill="#9d7360" />
      <path d="M14-38L21-37" stroke="#fff7e7" strokeWidth="3" />
      <Windows x={-17} y={-4} count={2} />
      <path d="M13 7l6-3v12l-6 3Z" fill="#edc888" />
      <path d="M-4 9l6 1v12l-6-2Z" fill="#634e41" />
    </g>
  );
}
function Parcel({
  x,
  y,
  color = "#ae7352",
}: {
  x: number;
  y: number;
  color?: string;
}) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <path d="M0 0L7-4 15 0 8 4Z" fill="#dcc29a" />
      <path d="M0 0V9L8 13V4Z" fill={color} />
      <path d="M8 4L15 0V9L8 13Z" fill="#876344" />
      <path
        d="M4 2V11M11 2V11M3-2L11 2"
        fill="none"
        stroke="#f3dfae"
        strokeWidth="2"
      />
    </g>
  );
}
function Lantern({ x, y }: { x: number; y: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <path d="M0 9V-15H7" stroke="#5a6861" strokeWidth="2" fill="none" />
      <rect
        x="4"
        y="-14"
        width="6"
        height="8"
        rx="1"
        fill="#ffe2a0"
        stroke="#876c43"
      />
      <path d="M3-14L7-18 11-14Z" fill="#516e65" />
    </g>
  );
}

export function Landmark({ node }: { node: WorldNode }) {
  const id = node.id;
  return (
    <g className={"settlement-art landmark-" + id} aria-hidden="true">
      <ellipse
        cy="19"
        rx={id === "hq" ? 65 : id === "workshop" ? 55 : 45}
        ry="17"
        fill="#f6f3e5"
        opacity=".85"
      />
      <ellipse
        cx="9"
        cy="23"
        rx={id === "hq" ? 56 : 36}
        ry="9"
        fill="#426d70"
        opacity=".16"
      />
      {id === "hq" ? (
        <>
          <path d="M-53-15H48V22H-53Z" fill="#c79d70" />
          <path d="M48-15L62-26V12L48 22Z" fill="#84624e" />
          <path d="M-62-16L-39-39 64-26 49-10Z" fill="#f5f3e8" />
          <path d="M-39-35L58-25 47-16-54-20Z" fill="#52796d" />
          <path
            d="M-60-16L49-10 63-25"
            fill="none"
            stroke="#fff9e9"
            strokeWidth="3"
          />
          <Windows x={-45} y={-7} count={3} />
          <Windows x={18} y={-4} count={2} />
          <path d="M-15-56H13V25H-15Z" fill="#d8b589" />
          <path d="M13-56L23-64V18L13 25Z" fill="#9d7c5e" />
          <path d="M-21-57L-2-83 27-65 13-50Z" fill="#fbf7e8" />
          <path d="M-2-78L21-64 13-57-16-59Z" fill="#456b61" />
          <circle
            cx="-1"
            cy="-39"
            r="10"
            fill="#f9e4af"
            stroke="#8a6847"
            strokeWidth="2"
          />
          <path
            d="M-1-46V-39L4-36"
            stroke="#5c6454"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
          />
          <path d="M-8 25V10a7 7 0 0 1 14 0v15" fill="#795c43" />
          <path d="M-5 24V11a4 4 0 0 1 8 0v13" fill="#ffd78b" />
          <path d="M-7-14H5V-3H-7Z" fill="#f9dba0" />
          <path d="M-1-14V-3" stroke="#88684d" />
          <path
            d="M-2-82V-97M-1-96L17-91-1-87"
            fill="#a85f4a"
            stroke="#977448"
            strokeWidth="1.2"
          />
          <path
            d="M-58 28Q0 37 57 27"
            stroke="#ac9567"
            strokeWidth="1.5"
            fill="none"
          />
          {[-48, -32, -16, 0, 16, 32, 48].map((x) => (
            <circle
              key={x}
              cx={x}
              cy={32 - Math.abs(x) / 14}
              r="1.8"
              fill="#e9bb67"
            />
          ))}
          <Lantern x={-54} y={17} />
          <Lantern x={49} y={18} />
        </>
      ) : id === "aurora" ? (
        <>
          <Cottage x={-25} y={13} scale={0.8} tint="#a3977b" />
          <path d="M-7-35Q10-42 28-35V13Q11 23-7 13Z" fill="#b6b9a0" />
          <path d="M12-37Q21-38 28-35V13Q21 17 12 17Z" fill="#7b9288" />
          <ellipse cx="10" cy="-35" rx="18" ry="5" fill="#5a7c76" />
          <path
            d="M-10-36C-9-63 29-65 31-36Q11-29-10-36Z"
            fill="#6d9791"
            stroke="#dce8d6"
            strokeWidth="2"
          />
          <path
            d="M9-57Q-1-49 2-34M13-58Q23-51 24-34"
            fill="none"
            stroke="#a9c5b5"
            strokeWidth="1.5"
          />
          <path d="M12-44L34-58" stroke="#425e5c" strokeWidth="8" />
          <path d="M31-61L37-53" stroke="#d6d2ac" strokeWidth="3" />
          <Windows x={-1} y={-23} count={2} />
          <path d="M7 0H16V18H7Z" fill="#526d62" />
          <path
            d="M-39-14V-57M-48-49H-30M-39-55L-33-49-39-43-45-49Z"
            stroke="#687d70"
            fill="#c4cfb6"
            strokeWidth="1.7"
          />
          <circle cx="-48" cy="-49" r="3" fill="#cbad73" />
          <circle cx="-30" cy="-49" r="3" fill="#cbad73" />
        </>
      ) : id === "workshop" ? (
        <>
          <path d="M-33-20V-63H-24V-15M21-20V-52H29V-17" fill="#8a6658" />
          <path d="M-35-63H-23M20-52H30" stroke="#f3ecdc" strokeWidth="3" />
          <path
            d="M-29-69C-40-80-19-80-26-91M25-58Q36-69 25-76"
            fill="none"
            stroke="#ecf0e2"
            strokeWidth="5"
            strokeLinecap="round"
            opacity=".65"
          />
          <path d="M-49-9L26-5V26L-49 19Z" fill="#b28464" />
          <path d="M26-5L46-18V15L26 26Z" fill="#795b4b" />
          <path d="M-53-10L-32-33-8-24 8-35 50-19 28-2Z" fill="#f2f1df" />
          <path d="M-32-29L-8-20 8-31 45-18 27-8-46-14Z" fill="#6c8980" />
          <path
            d="M-52-10L28-2 49-18"
            stroke="#fff8e6"
            strokeWidth="3"
            fill="none"
          />
          <Windows x={-42} y={-3} count={4} />
          <path d="M5 8H23V25H5Z" fill="#665743" />
          <path d="M8 10H20V24H8Z" fill="#e0bc7b" />
          <path
            d="M-48 21L26 28 46 18"
            stroke="#ccc8ac"
            strokeWidth="4"
            fill="none"
          />
          <Parcel x={30} y={20} />
          <Parcel x={43} y={13} color="#78917a" />
          <path
            d="M-34 14h17m-14-3 2-6 6 1 4 5m-11 3v3m9-3v3"
            fill="none"
            stroke="#f4dba3"
            strokeWidth="1.6"
          />
        </>
      ) : id === "depot" ? (
        <>
          <path d="M-43-12L19-6V25L-43 19Z" fill="#b9a17d" />
          <path d="M19-6L43-22V10L19 25Z" fill="#83735d" />
          <path d="M-48-13L-22-38 48-23 21-3Z" fill="#f3f1df" />
          <path d="M-22-34L42-22 19-10-41-16Z" fill="#779083" />
          <path
            d="M-47-13L21-3 47-23"
            stroke="#fff9e8"
            strokeWidth="3"
            fill="none"
          />
          <path d="M-34 0H-16V21H-34ZM-8 2H10V24H-8Z" fill="#52685a" />
          <path
            d="M-32 4H-18M-32 9H-18M-32 14H-18M-6 6H8M-6 11H8M-6 16H8"
            stroke="#9cad8e"
          />
          <path
            d="M-45 23L23 30 44 15"
            stroke="#c9b894"
            strokeWidth="4"
            fill="none"
          />
          <Parcel x={25} y={20} />
          <Parcel x={38} y={12} color="#7c967e" />
          <Parcel x={-40} y={22} color="#a5634c" />
          <path
            d="M-2-24l8 1v8l-8-1zM2-24v8"
            fill="#e5c082"
            stroke="#f6e6bc"
            strokeWidth="1.4"
          />
        </>
      ) : id === "bell" ? (
        <>
          <Cottage x={-30} y={10} scale={0.7} />
          <Cottage x={26} y={15} scale={0.65} tint="#bd9773" />
          <path d="M-9-52H9V24H-9Z" fill="#d1bb91" />
          <path d="M9-52L19-60V17L9 24Z" fill="#9a8868" />
          <path d="M-15-53L0-81 25-62 10-48Z" fill="#f4f4e4" />
          <path d="M0-75L19-62 10-54-10-55Z" fill="#597967" />
          <path d="M-5-40a5 5 0 0 1 10 0v14H-5Z" fill="#51695d" />
          <path d="M-4-30Q-3-32-3-36a3 3 0 0 1 6 0q0 4 1 6Z" fill="#d9b268" />
          <circle cy="-28" r="1.5" fill="#ebd4a0" />
          <path d="M-4 24V9a4 4 0 0 1 8 0v15" fill="#7b664b" />
          <Windows x={-3} y={-16} count={1} />
          <Lantern x={-37} y={20} />
        </>
      ) : id === "holly" ? (
        <>
          <Cottage x={-27} y={7} scale={0.85} tint="#a77d61" />
          <Cottage x={22} y={16} scale={0.85} tint="#b68d69" />
          <path
            d="M-11 28Q1 23 11 31M-35 27Q-29 23-21 27"
            fill="none"
            stroke="#cccbb3"
            strokeWidth="2"
          />
          <AtlasTree x={17} y={-15} scale={0.65} variant={1} />
          <Lantern x={-6} y={20} />
          <path d="M-39 3l13 3M-39 7l13 3" stroke="#6c594b" strokeWidth="1" />
        </>
      ) : id === "ginger" ? (
        <>
          <Cottage x={-7} y={4} scale={1.3} tint="#b77a51" />
          <path
            d="M-42-10Q-35-7-29-10Q-22-3-16-6Q-9 1-2-2Q4 4 10 0"
            fill="none"
            stroke="#fff0cd"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M-29-2L-29 20M3 7V31"
            stroke="#edcc9e"
            strokeWidth="2"
            strokeDasharray="3 2"
          />
          <circle
            cx="-21"
            cy="-21"
            r="6"
            fill="#b4714d"
            stroke="#f4ddb6"
            strokeWidth="2"
          />
          <path d="M-25-21h8M-21-25v8" stroke="#f4ddb6" />
          <path
            d="M29 23V2M41 26V5M26 1L33-8 46 4Z"
            fill="#805d42"
            stroke="#f6e1bb"
            strokeWidth="2"
          />
          <path d="M27 17L43 20" stroke="#c69056" strokeWidth="4" />
        </>
      ) : id === "harbor" ? (
        <>
          <path
            d="M12 28L76 35 90 26 26 19Z"
            fill="#a99a78"
            stroke="#f2ecdb"
            strokeWidth="2"
          />
          {[24, 36, 48, 60, 72].map((x) => (
            <path
              key={x}
              d={"M" + x + " 23v12m5-9v8"}
              stroke="#706e5b"
              strokeWidth="1.3"
            />
          ))}
          <path
            d="M31 29v12M65 34v12M86 27v11"
            stroke="#686e60"
            strokeWidth="3"
          />
          <Cottage x={-28} y={15} scale={0.7} tint="#a98668" />
          <path d="M-3-48H11L17 24Q5 29-9 23Z" fill="#e1dec5" />
          <path d="M7-48H11L17 24 7 26Z" fill="#a7b3a2" />
          <path d="M-5-25H13L14-13H-6Z" fill="#ab6654" />
          <path
            d="M-7-57H15V-45H-7Z"
            fill="#ffdfa0"
            stroke="#727e6b"
            strokeWidth="2"
          />
          <path
            d="M-12-58L4-72 20-58Z"
            fill="#5b7a70"
            stroke="#eef1db"
            strokeWidth="2"
          />
          <path
            d="M-4-55V-47M4-57V-45M12-55V-47"
            stroke="#927847"
            strokeWidth="1.5"
          />
          <path d="M-1 23V12a4 4 0 0 1 8 0v13" fill="#7c7057" />
          <path d="M17-50L72-65V-38Z" fill="#ffe7ad" opacity=".2" />
          <path
            d="M64 51Q78 63 91 48L85 46 65 48Z"
            fill="#796952"
            stroke="#e1d5b5"
            strokeWidth="1.5"
          />
          <path
            d="M77 34V52M70 46L77 34 85 44Z"
            stroke="#d9d8bb"
            fill="#e5e3cd"
          />
        </>
      ) : id === "frost" ? (
        <g transform="rotate(-22)">
          <path
            d="M-38 7Q0 28 38 7V18H26Q19 3 11 18H-10Q-19 3-26 18H-38Z"
            fill="#849187"
          />
          <path
            d="M-41-8Q0-18 41-8V8Q0-1-41 8Z"
            fill="#c7bd9c"
            stroke="#637f77"
            strokeWidth="1.5"
          />
          {[-32, -24, -16, -8, 0, 8, 16, 24, 32].map((x) => (
            <path
              key={x}
              d={"M" + x + " -9V7"}
              stroke="#9b977e"
              strokeWidth="1"
            />
          ))}
          <path
            d="M-41-8Q0-19 41-8M-41 8Q0-3 41 8"
            stroke="#f7f4df"
            strokeWidth="4"
            fill="none"
          />
          {[-38, -20, 0, 20, 38].map((x) => (
            <path
              key={x}
              d={"M" + x + " -7V-18M" + x + " 9V-1"}
              stroke="#7e8877"
              strokeWidth="2"
            />
          ))}
          <path
            d="M-40-18Q0-26 40-18M-40-1Q0-9 40-1"
            stroke="#b6b89a"
            strokeWidth="2"
            fill="none"
          />
        </g>
      ) : id === "pine" ? (
        <>
          <path
            d="M-20 20L-13-31M20 20L13-31M-17 12L15-22M17 12L-15-22"
            stroke="#856b4e"
            strokeWidth="4"
            fill="none"
          />
          <path d="M-21-33H16V-13H-21Z" fill="#b99a6f" />
          <path d="M16-33L28-40V-20L16-13Z" fill="#7d6d50" />
          <path d="M-27-34L-5-57 32-42 17-29Z" fill="#ecf0da" />
          <path d="M-5-53L27-41 17-35-20-36Z" fill="#638477" />
          <Windows x={-15} y={-27} count={2} />
          <path
            d="M-28-12H26M-25-11V-22M23-12V-25"
            stroke="#c9b58b"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M7-11L-3 22M5-4H-6M3 3H-8M0 11H-11M-2 18H-13"
            stroke="#927b58"
            strokeWidth="1.7"
          />
        </>
      ) : (
        <>
          <path d="M-47 20Q-44-10-26-38L-13-29-9 8-22 22Z" fill="#9baea3" />
          <path d="M-44 8L-27-36-15-29-11-3-23-10Z" fill="#f3f3e1" />
          <path d="M14 17L17-34 29-51 49-20 52 24Z" fill="#829c91" />
          <path d="M17-29L29-49 43-27 32-30 25-17Z" fill="#eef1dd" />
          <path
            d="M-16 28Q8 12 1-1T8-29"
            stroke="#f9f4df"
            strokeWidth="10"
            fill="none"
          />
          <path
            d="M-16 28Q8 12 1-1T8-29"
            stroke="#c0bea0"
            strokeWidth="2"
            strokeDasharray="2 4"
            fill="none"
          />
          <Lantern x={-19} y={6} />
          <path
            d="M-20-1H-7L-3 3-7 7H-20Z"
            fill="#9a8058"
            stroke="#ece2bf"
            strokeWidth="1.3"
          />
        </>
      )}
    </g>
  );
}

function AtlasTree({
  x,
  y,
  scale = 1,
  variant = 0,
}: {
  x: number;
  y: number;
  scale?: number;
  variant?: number;
}) {
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + scale + ")"}>
      <ellipse cx="5" cy="8" rx="13" ry="4" fill="#466c68" opacity=".14" />
      <path d="M0-5V13" stroke="#7d8270" strokeWidth="2.5" />
      {variant % 3 === 2 ? (
        <>
          <path
            d="M0 8L-2-33M-1-20L-10-26M-1-12L9-21M0-3L-11-14"
            stroke="#88978a"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M-10-27Q-4-33 2-31M-10-15Q-2-19 3-16M3-22L10-24"
            stroke="#f6f4e4"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            d={
              variant % 2
                ? "M0-39Q-5-23-10-21L-6-19Q-11-10-16-8L-10-6Q-15 1-21 4Q-8 12 1 8Q11 12 21 4L11-7 16-8Q9-15 7-20L10-22Q3-30 0-39Z"
                : "M0-34Q-4-25-9-21L-5-19Q-11-14-14-10L-9-8Q-14 0-19 3Q-9 10 0 7Q9 11 18 3L9-9 13-10 5-20 8-22Q3-26 0-34Z"
            }
            fill={variant % 2 ? "#527d6e" : "#638879"}
          />
          <path
            d="M0-32Q-3-24-7-21L1-19 6-22M-5-12L-12-7Q-6-4 1-6L8-8M-10 0L-16 4Q-6 8 2 5"
            fill="#e6eddb"
          />
          <path
            d="M1-29Q4-18 11-10L7-8 17 4 7 6 0 3Z"
            fill="#355e5b"
            opacity=".35"
          />
        </>
      )}
    </g>
  );
}
const island =
  "M137 103C190 65 236 93 287 64C349 27 392 56 444 41C506 21 556 56 605 40C679 18 733 41 785 79C827 110 850 141 896 160C937 186 911 240 923 278C940 320 959 355 936 401C916 449 934 478 939 515C945 550 901 572 877 602C840 648 791 662 733 650C682 643 644 675 592 672C538 681 499 654 449 670C391 693 349 657 294 669C230 681 203 641 150 633C92 622 82 577 65 539C40 492 68 464 54 420C35 374 74 342 67 301C57 251 85 220 82 175C80 139 113 123 137 103Z";

export const AtlasTerrain = memo(function AtlasTerrain({
  state,
  uid,
}: {
  state: Scenario;
  uid: string;
}) {
  const groves = [
    [120, 340, 43, 74],
    [316, 380, 58, 53],
    [480, 559, 58, 45],
    [791, 359, 60, 73],
    [762, 586, 66, 25],
    [228, 195, 44, 27],
    [463, 209, 41, 20],
  ];
  const trees = groves
    .flatMap(([cx, cy, rx, ry], j) =>
      Array.from({ length: 9 }, (_, i) => ({
        x: cx + Math.cos(i * 2.399 + j) * rx * Math.sqrt((i + 1) / 9),
        y: cy + Math.sin(i * 2.399 + j) * ry * Math.sqrt((i + 1) / 9),
        scale: 0.48 + ((i * 7 + j * 3) % 11) * 0.027,
        variant: i + j,
      })),
    )
    .filter(
      (p) =>
        !state.nodes.some(
          (n) =>
            Math.abs(n.x - p.x) < (n.id === "hq" ? 82 : 65) &&
            p.y > n.y - 90 &&
            p.y < n.y + 63,
        ) &&
        !state.roads.some((r) => {
          const a = state.nodes.find((n) => n.id === r.from)!,
            b = state.nodes.find((n) => n.id === r.to)!;
          const t = Math.max(
            0,
            Math.min(
              1,
              ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) /
                ((b.x - a.x) ** 2 + (b.y - a.y) ** 2),
            ),
          );
          return (
            Math.hypot(
              p.x - a.x - t * (b.x - a.x),
              p.y - a.y - t * (b.y - a.y),
            ) < 17
          );
        }),
    )
    .sort((a, b) => a.y - b.y);
  const river =
    "M616 167C632 205 625 251 610 315C594 373 629 399 624 453C619 510 646 539 636 583C629 617 652 644 631 670";
  return (
    <g aria-hidden="true" className="terrain-art atlas-illustration">
      <defs>
        <radialGradient id={uid + "sea"} cx="43%" cy="42%" r="78%">
          <stop stopColor="#719c9b" />
          <stop offset=".72" stopColor="#436f78" />
          <stop offset="1" stopColor="#254e60" />
        </radialGradient>
        <linearGradient id={uid + "land"} x2=".8" y2="1">
          <stop stopColor="#e8eedc" />
          <stop offset=".52" stopColor="#d1dfcb" />
          <stop offset="1" stopColor="#b4ccc0" />
        </linearGradient>
        <linearGradient id={uid + "hill"} x2=".7" y2="1">
          <stop stopColor="#edf0de" />
          <stop offset="1" stopColor="#a6c0b2" />
        </linearGradient>
        <clipPath id={uid + "shore"}>
          <path d={island} />
        </clipPath>
        <pattern
          id={uid + "paper"}
          width="43"
          height="37"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="8" cy="7" r=".7" fill="#fffae9" opacity=".22" />
          <path d="M24 22h2M15 31h1" stroke="#466e66" opacity=".09" />
        </pattern>
      </defs>
      <rect width="1000" height="700" fill={"url(#" + uid + "sea)"} />
      <g stroke="#c6ddd0" fill="none" opacity=".1" strokeWidth=".6">
        {[100, 300, 500, 700, 900].map((x) => (
          <path key={x} d={"M" + x + " 0V700"} />
        ))}
        {[100, 300, 500].map((y) => (
          <path key={y} d={"M0 " + y + "H1000"} />
        ))}
      </g>
      <path
        d={island}
        fill="none"
        stroke="#afd1c5"
        strokeWidth="23"
        opacity=".14"
      />
      <path
        d={island}
        fill="none"
        stroke="#e1ead5"
        strokeWidth="10"
        opacity=".45"
      />
      <path
        d={island}
        fill={"url(#" + uid + "land)"}
        stroke="#f2f2df"
        strokeWidth="3"
      />
      <g clipPath={"url(#" + uid + "shore)"}>
        <path
          d="M57 294C175 211 223 319 343 280S506 248 575 306C432 381 396 465 225 438S94 384 57 430Z"
          fill="#b2cbb8"
          opacity=".35"
        />
        <path
          d="M60 521C181 474 245 562 368 525S508 560 572 603C446 658 407 635 305 659S119 626 60 521Z"
          fill="#e1e8d3"
          opacity=".7"
        />
        <path
          d="M675 308C721 259 857 293 932 349L929 543C855 502 751 480 703 540C739 420 691 407 675 308Z"
          fill="#a8c4b6"
          opacity=".27"
        />
        <g fill="none" stroke="#f5f3df" strokeWidth="1.7" opacity=".7">
          <path d="M87 382Q172 348 228 390T374 408M95 398Q174 366 226 404T370 421M690 567Q767 525 873 569M700 580Q771 542 865 584M221 582Q263 563 293 579" />
        </g>
        <path
          d="M131 147C161 118 210 132 227 157C244 186 209 218 176 213C139 219 114 175 131 147Z"
          fill="#82aba5"
          stroke="#eff1dc"
          strokeWidth="6"
        />
        <path
          d="M144 151Q178 136 211 159M139 172Q180 160 219 179M151 194L178 176 198 202"
          stroke="#c6dbca"
          strokeWidth="1.5"
          fill="none"
        />
        <path d={river} stroke="#eef1df" strokeWidth="31" fill="none" />
        <path d={river} stroke="#64969b" strokeWidth="20" fill="none" />
        <path
          d={river}
          stroke="#b0cfca"
          strokeWidth="7"
          fill="none"
          opacity=".8"
        />
        <g stroke="#8ba69a" strokeWidth=".7" strokeLinejoin="round">
          <path
            d="M346 138Q365 109 380 91L396 57 421 73Q444 111 460 137Q410 154 346 138Z"
            fill={"url(#" + uid + "hill)"}
          />
          <path d="M396 57L414 97 407 123 444 141 422 93Z" fill="#8eaba0" />
          <path
            d="M377 96L396 57 419 73 433 103 416 91 408 100 396 80 389 99Z"
            fill="#f9f6e6"
            stroke="none"
          />
          <path
            d="M431 137Q445 91 470 76L487 53 509 77 521 105 550 138Q483 153 431 137Z"
            fill="#b5cabc"
          />
          <path d="M487 53L493 112 535 142 511 81Z" fill="#8ca89b" />
          <path
            d="M457 94L487 53 509 77 515 96 499 83 491 97 484 78 471 93Z"
            fill="#f4f3e2"
            stroke="none"
          />
          <path
            d="M639 123Q658 94 670 74L695 53 719 68Q748 100 760 138Z"
            fill="#aec5b7"
          />
          <path d="M695 53L705 100 743 129 722 76Z" fill="#829f94" />
          <path
            d="M667 81L695 53 719 68 735 92 715 81 706 91 695 71 682 85Z"
            fill="#f2f1df"
            stroke="none"
          />
          <path
            d="M737 159L763 118 778 96 797 105 817 134 844 173Q786 181 737 159Z"
            fill="#c0d2bf"
          />
          <path d="M778 96L786 144 827 174 799 110Z" fill="#96b2a4" />
          <path
            d="M759 127L778 96 797 105 812 126 795 120 786 128 778 112 770 130Z"
            fill="#f4f2de"
            stroke="none"
          />
        </g>
        <path
          d="M340 146Q415 154 441 145T551 145M646 141Q702 153 737 148T839 180"
          fill="none"
          stroke="#f4f2de"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <rect width="1000" height="700" fill={"url(#" + uid + "paper)"} />
        {trees.map((p, i) => (
          <AtlasTree key={i} {...p} />
        ))}
        <g className="terrain-labels">
          <text x="483" y="185" textAnchor="middle">
            STARLIGHT HIGHLANDS
          </text>
          <text
            x="204"
            y="412"
            textAnchor="middle"
            transform="rotate(-10 204 412)"
          >
            EVERGREEN WILDS
          </text>
          <text x="771" y="639" textAnchor="middle">
            LANTERN COAST
          </text>
          <text x="175" y="238" textAnchor="middle">
            MIRROR LAKE
          </text>
        </g>
      </g>
      <g stroke="#c9ded0" fill="none" strokeWidth="1.2" opacity=".5">
        <path d="M943 157q9-5 18 0m-12 5q9-5 18 0M961 382q8-4 16 0M918 616q12-5 24 0m-17 6q10-4 18 0M38 253q9-4 18 0M66 654q11-5 22 0" />
      </g>
      <g transform="translate(53 70)" stroke="#d1e2d2" fill="none" opacity=".8">
        <circle r="17" strokeWidth=".8" />
        <path d="M0-25V25M-25 0H25M0-17L5 0 0 17-5 0Z" strokeWidth="1" />
        <text
          y="-31"
          fill="#e2e9d6"
          stroke="none"
          fontSize="10"
          textAnchor="middle"
        >
          N
        </text>
      </g>
    </g>
  );
});
