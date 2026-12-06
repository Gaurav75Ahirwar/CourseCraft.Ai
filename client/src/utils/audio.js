// Joins several WAV files (same format, plain 44-byte header) into one
export async function mergeWavBlobs(blobs) {
    const HEADER = 44;
    const buffers = await Promise.all(blobs.map((b) => b.arrayBuffer()));
    const dataLength = buffers.reduce((n, b) => n + (b.byteLength - HEADER), 0);

    const out = new Uint8Array(HEADER + dataLength);
    out.set(new Uint8Array(buffers[0], 0, HEADER), 0);

    let offset = HEADER;
    for (const b of buffers) {
        out.set(new Uint8Array(b, HEADER), offset);
        offset += b.byteLength - HEADER;
    }

    const view = new DataView(out.buffer);
    view.setUint32(4, 36 + dataLength, true);
    view.setUint32(40, dataLength, true);

    return new Blob([out], { type: "audio/wav" });
}