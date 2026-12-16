// Ableton Live 13 -> 12 conversion, off the main thread. Files never leave the browser.
import { inspect13, downgrade13to12 } from './lib/als13.js';
self.onmessage = async (e) => {
  const { id, type, payload } = e.data;
  try {
    const bytes = new Uint8Array(await payload.file.arrayBuffer());
    if (type === 'inspect') self.postMessage({ id, ok: true, result: inspect13(bytes) });
    else if (type === 'downgrade') {
      const r = downgrade13to12(bytes);
      self.postMessage({ id, ok: true, result: r }, [r.bytes.buffer]);
    }
  } catch (err) {
    const msg = err?.message && err.message !== '[object Object]' ? err.message : 'Something went wrong while reading this set. It may be damaged.';
    self.postMessage({ id, ok: false, error: msg, code: err?.code || null });
  }
};
