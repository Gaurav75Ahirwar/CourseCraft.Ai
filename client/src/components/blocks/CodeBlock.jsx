import { useState } from "react";

export default function CodeBlock({ block }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(block.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="mt-5 overflow-hidden rounded-xl border border-line bg-[#eef1f6] dark:bg-[#0b1220]">
      <div className="flex items-center justify-between border-b border-line px-4 py-2 dark:border-white/10">
        <span className="font-mono text-xs uppercase tracking-wide text-muted">
          {block.language || "code"}
        </span>
        <button
          type="button"
          onClick={copy}
          className="text-xs font-medium text-muted transition hover:text-fg"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-sm leading-6 text-slate-800 dark:text-slate-100">
        <code>{block.text}</code>
      </pre>
    </div>
  );
}
