// Premiere project viewer worker: reads a .prproj and summarises it. Files never leave the browser.
import { summarize } from './lib/prproj-view.js';
self.onmessage = async (e) => {
  const { id, payload } = e.data;
  try {
    const bytes = new Uint8Array(await payload.file.arrayBuffer());
    self.postMessage({ id, ok: true, result: summarize(bytes) });
  } catch (err) {
    const msg = err?.message && err.message !== '[object Object]' ? err.message : 'Something went wrong while reading this project. It may be damaged.';
    self.postMessage({ id, ok: false, error: msg, code: err?.code || null });
  }
};
