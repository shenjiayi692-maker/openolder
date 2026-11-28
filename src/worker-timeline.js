// Timeline XML converter worker (FCPXML <-> Premiere XML). Files never leave the browser.
import { convert } from './lib/timeline.js';
const decode = (b) => {
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b);
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b);
  return new TextDecoder('utf-8').decode(b);
};
self.onmessage = async (e) => {
  const { id, payload } = e.data;
  try {
    const bytes = new Uint8Array(await payload.file.arrayBuffer());
    if (bytes[0] === 0x50 && bytes[1] === 0x4b) throw Object.assign(new Error('This is a zip file. Unzip it and choose the .fcpxml or .xml file inside.'), { code: 'zip' });
    self.postMessage({ id, ok: true, result: convert(decode(bytes)) });
  } catch (err) {
    const msg = err?.message && err.message !== '[object Object]' ? err.message : 'Something went wrong while reading this file.';
    self.postMessage({ id, ok: false, error: msg, code: err?.code || null });
  }
};
