import Icon from "../ui/Icon";

export default function DownloadButton({
  onClick,
  busy = false,
  children = "Download PDF",
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="flex w-full items-center justify-center gap-2 rounded-xl border border-line px-5 py-2.5 text-sm font-semibold transition hover:border-fg/40 active:scale-[0.98] disabled:opacity-60 sm:w-auto"
    >
      <Icon name="download" className="h-4 w-4" />
      {busy ? "Preparing..." : children}
    </button>
  );
}
