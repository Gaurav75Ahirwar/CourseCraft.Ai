export function LogoMark({ className = "h-8 w-8" }) {
  return <img src="/logo-mark.svg" alt="" className={className} />;
}

export default function Logo({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="text-xl font-extrabold tracking-tight">
        CourseCraft<span className="font-semibold text-muted">.ai</span>
      </span>
    </span>
  );
}
