export function Logo({ traco = 9.5, className = "" }: { traco?: number; className?: string }) {
  return (
    <svg
      viewBox="20 30 1690 250"
      role="img"
      aria-label="dLuxo"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={traco}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="124" cy="176" r="94" />
      <path d="M219 43V271M492 40V270H668M778 40V155A114.5 114.5 0 0 0 1007 155M1007 40V270M1136 40 1343 268M1343 40 1136 268" />
      <circle cx="354" cy="186" r="36" fill="currentColor" stroke="none" />
      <circle cx="1580" cy="155" r="114.5" />
    </svg>
  );
}
