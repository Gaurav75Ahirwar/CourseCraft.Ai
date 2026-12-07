import { useEffect } from "react";
import { createPortal } from "react-dom";
import ProgressBar from "../ui/ProgressBar";

// Full-screen progress view shared by every download
export default function ExportOverlay({
  title,
  text,
  done = 0,
  total = 0,
  hint = "Please keep this screen open until it finishes.",
  onCancel,
}) {
  // Ask the phone not to dim or lock the screen while a long download is built
  useEffect(() => {
    let lock = null;
    let released = false;

    const request = async () => {
      try {
        lock = await navigator.wakeLock?.request("screen");
        if (released) lock?.release();
      } catch {
        // not supported or refused: the download still works
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible" && !released) request();
    };

    request();
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      released = true;
      document.removeEventListener("visibilitychange", onVisible);
      lock?.release()?.catch?.(() => {});
    };
  }, []);

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-page p-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]"
    >
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-5 shadow-lg sm:p-6">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-line border-t-fg motion-reduce:animate-none" />
          <p className="font-semibold">{title}</p>
        </div>

        {total > 0 && (
          <div className="mt-4">
            <ProgressBar done={done} total={total} />
          </div>
        )}
        {text && <p className="mt-3 text-sm text-muted">{text}</p>}
        <p className="mt-3 text-xs text-muted">{hint}</p>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="mt-5 w-full rounded-xl border border-line px-4 py-2 text-sm font-medium transition hover:border-fg/40 sm:w-auto"
          >
            Cancel
          </button>
        )}
      </div>
    </div>,
    document.body,
  );
}
