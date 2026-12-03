import { useEffect, useState } from "react";
import { api } from "../../../utils/api";

export default function VideoBlock({ block }) {
  const [state, setState] = useState({
    status: "loading",
    video: null,
    message: "",
  });

  useEffect(() => {
    let cancelled = false;

    api
      .getVideo(block.query)
      .then((video) => {
        if (!cancelled) setState({ status: "ready", video, message: "" });
      })
      .catch((err) => {
        if (!cancelled) {
          setState({ status: "failed", video: null, message: err.message });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [block.query]);

  if (state.status === "loading") {
    return (
      <div className="mt-5 flex aspect-video items-center justify-center rounded-2xl border border-line bg-surface text-sm text-muted">
        Finding a video...
      </div>
    );
  }

  if (state.status === "failed") {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(
      block.query,
    )}`;

    return (
      <div className="mt-5">
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm transition hover:border-fg/30 hover:shadow-md"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-accent-fg">
            ▶
          </span>
          <span>
            <span className="block text-xs font-medium uppercase tracking-wide text-muted">
              Search on YouTube
            </span>
            <span className="text-sm font-semibold">{block.query}</span>
          </span>
        </a>
        {state.message && (
          <p className="mt-2 text-xs text-muted">{state.message}</p>
        )}
      </div>
    );
  }

  const { videoId, title, channel } = state.video;

  return (
    <figure className="mt-5">
      <div className="aspect-video overflow-hidden rounded-2xl border border-line bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}`}
          title={title}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
      <figcaption className="mt-2 text-sm text-muted">
        <span className="font-medium text-fg">{title}</span> · {channel}
      </figcaption>
    </figure>
  );
}
