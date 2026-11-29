export default function CodeBlock({ block }) {
  return (
    <div className="mt-4 overflow-hidden rounded-xl bg-slate-900">
      {block.language && (
        <div className="border-b border-slate-700 px-4 py-1.5 text-xs uppercase tracking-wide text-slate-400">
          {block.language}
        </div>
      )}
      <pre className="overflow-x-auto p-4 text-sm leading-6 text-slate-100">
        <code>{block.text}</code>
      </pre>
    </div>
  );
}
