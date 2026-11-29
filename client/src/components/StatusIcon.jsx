export default function StatusIcon({ status, className = "h-4 w-4" }) {
  const label =
    status === "done"
      ? "Read"
      : status === "reading"
        ? "Reading"
        : "Not started";

  return (
    <svg
      viewBox="0 0 16 16"
      className={`${className} shrink-0`}
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      {status === "done" ? (
        <>
          <circle cx="8" cy="8" r="7" className="fill-emerald-500" />
          <path
            d="M4.8 8.2l2.2 2.2 4.2-4.6"
            fill="none"
            stroke="white"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : status === "reading" ? (
        <>
          <circle
            cx="8"
            cy="8"
            r="6.5"
            strokeWidth="1.4"
            className="fill-none stroke-amber-500"
          />
          <path d="M8 1.5a6.5 6.5 0 0 0 0 13z" className="fill-amber-500" />
        </>
      ) : (
        <circle
          cx="8"
          cy="8"
          r="6.5"
          strokeWidth="1.4"
          className="fill-none stroke-muted/60"
        />
      )}
    </svg>
  );
}
