const PAGE_W = 210; // A4, in mm
const PAGE_H = 297;
const MARGIN = 15;
const CONTENT_W = PAGE_W - MARGIN * 2;
const BOTTOM = PAGE_H - MARGIN;
const CONTENT_H = BOTTOM - MARGIN;
const SCALE = 2; // image sharpness
const KEEP_WITH_NEXT_MM = 30; // a heading needs this much of the next block on its page
const MIN_SPLIT_MM = 40; // don't start a page-spanning block in a smaller gap than this

export function pdfFilename(title) {
    const clean = (title || "")
        .replace(/[\\/:*?"<>|]+/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .slice(0, 80);
    return `${clean || "lesson"}.pdf`;
}

// Turns every [data-pdf-block] inside `root` into images and lays them out on A4 pages
export async function exportElementToPdf(root, { filename, onProgress, signal }) {
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas-pro"),
        import("jspdf"),
    ]);

    await document.fonts.ready;
    signal?.throwIfAborted();

    const blocks = [...root.querySelectorAll("[data-pdf-block]")];
    if (blocks.length === 0) throw new Error("Nothing to export");

    const mmPerPx = CONTENT_W / root.offsetWidth;

    // 1. Capture each block as an image
    const items = [];
    for (let i = 0; i < blocks.length; i++) {
        const el = blocks[i];
        const canvas = await html2canvas(el, {
            scale: SCALE,
            backgroundColor: "#ffffff",
            windowWidth: 1280,
            logging: false,
        });
        signal?.throwIfAborted();

        items.push({
            canvas,
            gap: (parseFloat(getComputedStyle(el).marginTop) || 0) * mmPerPx,
            w: (canvas.width / SCALE) * mmPerPx,
            h: (canvas.height / SCALE) * mmPerPx,
            keep: el.hasAttribute("data-pdf-keep"),
        });
        onProgress?.(i + 1, blocks.length);
    }

    // 2. Lay the images out on pages
    const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
    let y = MARGIN;

    const put = (canvas, yMm, wMm, hMm) =>
        pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", MARGIN, yMm, wMm, hMm);

    items.forEach((item, idx) => {
        if (y > MARGIN) y += item.gap;

        const next = items[idx + 1];
        const needed =
            item.keep && next
                ? item.h + next.gap + Math.min(next.h, KEEP_WITH_NEXT_MM)
                : item.h;

        if (y + needed > BOTTOM && y > MARGIN) {
            // Not enough room: use a fresh page (also for tall blocks, to avoid a thin sliver)
            if (item.h <= CONTENT_H || BOTTOM - y < MIN_SPLIT_MM) {
                pdf.addPage();
                y = MARGIN;
            }
        }

        if (y + item.h <= BOTTOM) {
            put(item.canvas, y, item.w, item.h);
            y += item.h;
            return;
        }

        // Taller than the space left: slice into strips, one per page
        const pxPerMm = item.canvas.height / item.h;
        let offsetMm = 0;

        while (offsetMm < item.h - 0.01) {
            const sliceMm = Math.min(BOTTOM - y, item.h - offsetMm);
            const slicePx = Math.max(1, Math.round(sliceMm * pxPerMm));

            const strip = document.createElement("canvas");
            strip.width = item.canvas.width;
            strip.height = slicePx;
            const ctx = strip.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, strip.width, strip.height);
            ctx.drawImage(
                item.canvas,
                0,
                Math.round(offsetMm * pxPerMm),
                strip.width,
                slicePx,
                0,
                0,
                strip.width,
                slicePx
            );

            put(strip, y, item.w, sliceMm);
            offsetMm += sliceMm;
            y += sliceMm;

            if (offsetMm < item.h - 0.01) {
                pdf.addPage();
                y = MARGIN;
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