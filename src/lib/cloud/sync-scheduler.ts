/** Local commits stay immediate; only network work is batched. */
export const AUTO_SYNC_DELAY = 30_000;
export const REMOTE_SYNC_INTERVAL = 120_000;
export function createSyncScheduler(run: (pull: boolean) => Promise<void>, enabled: () => boolean) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;
  let needsPull = false;
  let lastStarted = Date.now();
  let running: Promise<void> | undefined;
  const request = () => {
    if (stopped || !enabled()) return Promise.resolve();
    if (running) return running;
    if (timer) clearTimeout(timer);
    timer = undefined;
    lastStarted = Date.now();
    const pull = needsPull; needsPull = false;
    running = run(pull).finally(() => { running = undefined; });
    return running;
  };
  return {
    schedule(pull = false) {
      needsPull ||= pull;
      if (stopped || timer || !enabled()) return;
      // Further writes do not postpone the batch indefinitely.
      timer = setTimeout(() => { timer = undefined; void request().catch(() => {}); }, Math.max(0, AUTO_SYNC_DELAY - (Date.now() - lastStarted)));
    },
    request,
    stop() { stopped = true; if (timer) clearTimeout(timer); timer = undefined; },
  };
}
