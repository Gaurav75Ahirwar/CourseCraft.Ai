// Runs `worker` over `items`, at most `limit` at a time.
// Stops starting new items when the signal is aborted. Workers must handle their own errors.
export async function runPool(items, limit, worker, signal) {
    let next = 0;

    const lanes = Array.from({ length: Math.min(limit, items.length) }, async () => {
        while (next < items.length && !signal?.aborted) {
            const i = next++;
            await worker(items[i], i);
        }
    });

    await Promise.all(lanes);
}