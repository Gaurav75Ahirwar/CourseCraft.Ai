// A circle with the first letter of the name (a picture can replace it later)
export default function Avatar({ name, className = "h-8 w-8 text-sm" }) {
  const initial = (name?.trim()?.[0] ?? "?").toUpperCase();

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-accent font-bold text-accent-fg ${className}`}
    >
      {initial}
    </span>
  );
}
