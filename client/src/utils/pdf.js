const PAGE_W = 210; // A4, in mm
const PAGE_H = 297;
const MARGIN = 15;
const CONTENT_W = PAGE_W - MARGIN * 2;
const BOTTOM = PAGE_H - MARGIN;
const CONTENT_H = BOTTOM - MARGIN;
const SCALE = 2; // image sharpness
const MIN_LINES = 2; // never leave fewer than two lines of a paragraph alone on a page
const MIN_SPLIT_MM = 40; // don't start slicing a tall block in a smaller gap than this
const EPS = 0.01;

export function pdfFilename(title) {
    const clean = (title || "")
        .replace(/[\\/:*?"<>|]+/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .slice(0, 80);
    return `${clean || "lesson"}.pdf`;
}

// Turns every [data-pdf-block] inside `root` into images and lays them out on A4 pages.
// Block attributes:
//   data-pdf-keep   keep this block together with the start of the next one (headings)
//   data-pdf-break  always start a new page before this block
//   data-pdf-lines  the block is a paragraph that may be split between pages at line boundaries
export async function exportElementToPdf(root, { filename, onProgress, signal }) {
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas-pro"),
        import("jspdf"),
    ]);

    await document.fonts.ready;
    signal?.throwIfAborted();

    const els = [...root.querySelectorAll("[data-pdf-block]")];
    if (els.length === 0) throw new Error("Nothing to export");

    const mmPerPx = CONTENT_W / root.offsetWidth;

    // 1. Capture each block as an image
    const items = [];
    for (let i = 0; i < els.length; i++) {
        const el = els[i];
        const canvas = await html2canvas(el, {
            scale: SCALE,
            backgroundColor: "#ffffff",
            windowWidth: 1280,
            logging: false,
        });
        signal?.throwIfAborted();

        const style = getComputedStyle(el);
        const lineHeightPx = parseFloat(style.lineHeight);
        const splittable = el.hasAttribute("data-pdf-lines") && lineHeightPx > 0;
        const lines = splittable
            ? Math.max(1, Math.round(el.offsetHeight / lineHeightPx))
            : 0;

        items.push({
            canvas,
            gap: (parseFloat(style.marginTop) || 0) * mmPerPx,
            w: (canvas.width / SCALE) * mmPerPx,
            h: (canvas.height / SCALE) * mmPerPx,
            keep: el.hasAttribute("data-pdf-keep"),
            pageBreak: el.hasAttribute("data-pdf-break"),
            lines,
            lineMm: lines ? lineHeightPx * mmPerPx : 0,
        });
        onProgress?.(i + 1, els.length);
    }

    // 2. Lay the images out on pages
    const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
    let y = MARGIN;

    const newPage = () => {
        pdf.addPage();
        y = MARGIN;
    };

    // Draws the part of `item` between fromMm and toMm (measured from its top) at the current position
    const draw = (item, fromMm, toMm) => {
        let canvas = item.canvas;
        let drawnMm = item.h;

        if (fromMm > EPS || toMm < item.h - EPS) {
            const pxPerMm = item.canvas.height / item.h;
            const sy = Math.round(fromMm * pxPerMm);
            const sh = Math.max(
                1,
                Math.min(item.canvas.height - sy, Math.round((toMm - fromMm) * pxPerMm))
            );

            const strip = document.createElement("canvas");
            strip.width = item.canvas.width;
            strip.height = sh;
            const ctx = strip.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, strip.width, strip.height);
            ctx.drawImage(item.canvas, 0, sy, strip.width, sh, 0, 0, strip.width, sh);

            canvas = strip;
            drawnMm = sh / pxPerMm;
        }

        pdf.addImage(
            canvas.toDataURL("image/jpeg", 0.92),
            "JPEG",
            MARGIN,
            y,
            item.w,
            drawnMm
        );
        y += drawnMm;
    };

    items.forEach((item, idx) => {
        if (item.pageBreak && y > MARGIN + EPS) newPage();
        if (y > MARGIN + EPS) y += item.gap;

        // Room needed at the start of this block. A heading also needs the start of what follows it.
        let needed = item.h;
        const next = items[idx + 1];
        if (item.keep && next && !next.pageBreak) {
            const canSplit = next.lines >= 2 * MIN_LINES;
            const nextPart = canSplit
                ? MIN_LINES * next.lineMm
                : Math.min(next.h, CONTENT_H);
            needed += next.gap + nextPart;
        }

        let offset = 0; // how much of the block has been drawn (mm)

        while (offset < item.h - EPS) {
            const remaining = item.h - offset;
            const room = BOTTOM - y;
            const need = offset === 0 ? needed : remaining;

            if (need <= room + EPS) {
                draw(item, offset, item.h);
                break;
            }

            // Not enough room: can part of the block stay on this page?
            let cut = 0;
            if (item.lines > 0) {
                const linesLeft = Math.round(remaining / item.lineMm);
                const maxFit = Math.floor((room + EPS) / item.lineMm);
                const fit = Math.min(maxFit, linesLeft - MIN_LINES);
                if (fit >= MIN_LINES) cut = fit * item.lineMm;
            } else if (item.h > CONTENT_H && room >= MIN_SPLIT_MM) {
                cut = room; // a block taller than a page (long code) is sliced
            }

            if (cut > 0) {
                draw(item, offset, offset + cut);
                offset += cut;
                newPage();
            } else if (y > MARGIN + EPS) {
                newPage(); // move the whole remaining block to a fresh page
            } else {
                // Already at the top of a page and it still doesn't fit: take a page-full
                const page =
                    item.lines > 0
                        ? Math.floor(CONTENT_H / item.lineMm) * item.lineMm
                        : CONTENT_H;
                const take = Math.min(page, remaining);
                draw(item, offset, offset + take);
                offset += take;
                if (offset < item.h - EPS) newPage();
            }
        }
    });

    // 3. Header and page numbers on every page
    const pages = pdf.getNumberOfPages();
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(130);
    for (let p = 1; p <= pages; p++) {
        pdf.setPage(p);
        pdf.text("CourseCraft", MARGIN, 9);
        pdf.text(`Page ${p} of ${pages}`, PAGE_W - MARGIN, PAGE_H - 8, {
            align: "right",
        });
    }

    signal?.throwIfAborted();
    pdf.save(filename);
}