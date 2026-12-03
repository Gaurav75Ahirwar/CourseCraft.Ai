import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import PdfLesson from "../../components/export/PdfLesson";
import { buildPdfBlob } from "./pdf";

// The PDF is always light, whatever theme the app is using
const LIGHT_TOKENS = {
  "--page": "#ffffff",
  "--surface": "#ffffff",
  "--fg": "#12203a",
  "--muted": "#5b6678",
  "--line": "#dde3ea",
};

// Renders one lesson into a hidden, light-themed, A4-width element and returns it as a PDF Blob.
// Callers should show a full-screen overlay while this runs.
export async function renderLessonPdf(props, options = {}) {
  const container = document.createElement("div");
  container.setAttribute("aria-hidden", "true");
  container.className = "bg-white font-sans text-fg";
  Object.assign(container.style, {
    position: "absolute",
    top: "0",
    left: "0",
    width: "720px",
    pointerEvents: "none",
  });
  for (const [name, value] of Object.entries(LIGHT_TOKENS)) {
    container.style.setProperty(name, value);
  }
  document.body.appendChild(container);

  const root = createRoot(container);
  try {
    flushSync(() => root.render(<PdfLesson {...props} />));
    return await buildPdfBlob(container, options);
  } finally {
    root.unmount();
    container.remove();
  }
}
