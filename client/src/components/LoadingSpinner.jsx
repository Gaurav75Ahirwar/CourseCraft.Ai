export default function LoadingSpinner({ text = "Loading..." }) {
  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-5 text-sm text-muted"
    >
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-fg motion-reduce:animate-none" />
      {text}
    </div>
  );
}
