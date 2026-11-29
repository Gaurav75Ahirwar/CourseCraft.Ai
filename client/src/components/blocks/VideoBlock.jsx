export default function VideoBlock({ block }) {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    block.query,
  )}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-indigo-300"
    >
      <span className="text-2xl">▶</span>
      <span>
        <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">
          Watch on YouTube
        </span>
        <span className="text-sm font-semibold">{block.query}</span>
      </span>
    </a>
  );
}
