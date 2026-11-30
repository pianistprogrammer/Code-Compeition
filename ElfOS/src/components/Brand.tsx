export function Star({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M16 1l3.8 11.2L31 16l-11.2 3.8L16 31l-3.8-11.2L1 16l11.2-3.8z"
        fill="currentColor"
      />
      <path
        d="M5 5l6 3M27 5l-6 3M5 27l6-3M27 27l-6-3"
        stroke="currentColor"
        opacity=".5"
      />
    </svg>
  );
}
export function Brand() {
  return (
    <div className="brand">
      <img src="/brand/mark.svg" alt="" />
      <span>
        Elf<span className="brand-os">OS</span>
        <small>NORTH POLE COMMAND</small>
      </span>
    </div>
  );
}
