// DaVinci Resolve project worker: reads and converts a .drp. Files never leave the browser.
import { inspectDrp, downgradeDrp } from './lib/drp.js';
self.onmessage = async (e) => {
  const { id, payload } = e.data;
  try {
    const bytes = new Uint8Array(await payload.file.arrayBuffer());
    if (!payload.target) {
      const { app, version, release } = inspectDrp(bytes);
      self.postMessage({ id, ok: true, result: { app, version, release } });
      return;
    }
    const r = downgradeDrp(bytes, payload.target);
    self.postMessage({ id, ok: true, result: r }, [r.bytes.buffer]);
  } catch (err) {
    self.postMessage({ id, ok: false, code: err?.code || null, error: err?.code ? err.message : 'Something went wrong while converting this project.' });
  }
};
