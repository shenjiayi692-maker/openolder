// Read-only summary of a Premiere Pro project (.prproj): which version saved it, its bins,
// sequences and the media files it links to. Nothing is changed and nothing leaves the browser.
// Uses the project reader from prproj.js (port of prem-down, MIT).
import { decodeProject, projectHead, getProjectVersion, releaseName, newestKnownVersion, DowngradeError } from './prproj.js';

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const unescape = (s) => s.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi, (m, e) => {
  if (e[0] !== '#') return ENT[e.toLowerCase()];
  const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return Number.isFinite(n) ? String.fromCodePoint(n) : m;
});
const first = (body, tag) => {
  const m = new RegExp(`<${tag}>([^<]*)</${tag}>`).exec(body);
  return m ? unescape(m[1]) : '';
};

// Every <Tag ObjectUID="..."> ... </Tag> block (these objects are not nested in themselves).
function blocks(xml, tag) {
  const out = [];
  const open = new RegExp(`<${tag} ObjectUID="[^"]*"[^>]*>`, 'g');
  const close = `</${tag}>`;
  let m;
  while ((m = open.exec(xml))) {
    const end = xml.indexOf(close, open.lastIndex);
    if (end < 0) break;
    out.push(xml.slice(open.lastIndex, end));
    open.lastIndex = end + close.length;
  }
  return out;
}

const baseName = (p) => p.split(/[\\/]/).pop();
const dirName = (p) => { const i = Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\')); return i > 0 ? p.slice(0, i) : ''; };
const extOf = (p) => { const m = /\.([A-Za-z0-9]{1,6})$/.exec(p); return m ? m[1].toLowerCase() : ''; };
const KIND = {
  video: 'mp4 mov mxf avi mts m2ts mkv r3d braw ari mpg mpeg m4v wmv webm crm dng'.split(' '),
  audio: 'wav aif aiff mp3 m4a aac flac ogg bwf'.split(' '),
  image: 'jpg jpeg png tif tiff psd gif bmp exr dpx heic webp ai svg'.split(' '),
};
const kindOf = (ext) => Object.keys(KIND).find((k) => KIND[k].includes(ext)) || 'other';

/**
 * Summarise a project without converting it.
 * @param {Uint8Array} bytes .prproj contents (gzipped or plain XML)
 */
export function summarize(bytes) {
  const head = projectHead(bytes);
  if (!head.includes('<PremiereData')) throw new DowngradeError('not-premiere', 'This does not look like a Premiere Pro project (.prproj).');
  const version = getProjectVersion(head);
  const base = { version, release: releaseName(version), unrecognised: version > newestKnownVersion() };
  let xml;
  try {
    xml = decodeProject(bytes);
  } catch (e) {
    if (e instanceof DowngradeError) throw e;
    // Very large projects cannot become one string in a browser tab: report the version only.
    return { ...base, partial: true, bins: [], clipCount: 0, sequences: [], media: [], generated: [] };
  }

  const bins = blocks(xml, 'BinProjectItem').map((b) => first(b, 'Name')).filter(Boolean);
  const clipCount = blocks(xml, 'ClipProjectItem').length;

  const sequences = blocks(xml, 'Sequence').map((b) => {
    const w = parseInt(first(b, 'MZ.Sequence.PreviewFrameSizeWidth'), 10);
    const h = parseInt(first(b, 'MZ.Sequence.PreviewFrameSizeHeight'), 10);
    return { name: first(b, 'Name') || '(untitled)', size: w > 0 && h > 0 ? `${w}×${h}` : '' };
  });

  const seen = new Map();
  const generated = new Set();
  for (const b of blocks(xml, 'Media')) {
    const path = first(b, 'ActualMediaFilePath') || first(b, 'FilePath');
    if (!path || seen.has(path)) continue;
    // Premiere-made items (bars and tone, black video, titles, captions) have a numeric id, not a file path.
    if (!/[\\/]/.test(path)) { generated.add(first(b, 'Title') || path); continue; }
    const ext = extOf(path);
    seen.set(path, { name: first(b, 'Title') || baseName(path), path, folder: dirName(path), ext, kind: kindOf(ext) });
  }
  const media = [...seen.values()].sort((a, b) => a.path.localeCompare(b.path));

  return { ...base, partial: false, bins, clipCount, sequences, media, generated: [...generated].sort() };
}

/** CSV of the media list (for relinking or collecting files). */
export function mediaCsv(media) {
  const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
  return ['File name,Type,Folder,Full path', ...media.map((m) => [m.name, m.kind, m.folder, m.path].map(q).join(','))].join('\r\n') + '\r\n';
}
