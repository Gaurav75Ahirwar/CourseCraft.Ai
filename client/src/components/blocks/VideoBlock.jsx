export default function VideoBlock({ block }) {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    block.query,
  )}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="mt-5 flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm transition hover:border-fg/30 hover:shadow-md"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-accent-fg">
        ▶
      </span>
      <span>
        <span className="block text-xs font-medium uppercase tracking-wide text-muted">
          Watch on YouTube
        </span>
        <span className="text-sm font-semibold">{block.query}</span>
      </span>
    </a>
  );
}
