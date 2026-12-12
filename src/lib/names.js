// Output file names for a batch. Projects from different folders often share a name ("edit.prproj"
// in each client folder); inside one zip the later one would silently replace the earlier one.
// uniqueNames keeps the first as it is and numbers the rest before the extension: edit.prproj,
// edit_2.prproj, edit_3.prproj. Names are compared without regard to case, because the zip is
// usually unpacked on Windows or macOS where "Edit.prproj" and "edit.prproj" are the same file.
export function uniqueNames(names) {
  const used = new Set();
  return names.map((name) => {
    const dot = name.lastIndexOf('.');
    const base = dot > 0 ? name.slice(0, dot) : name;
    const ext = dot > 0 ? name.slice(dot) : '';
    let out = name;
    for (let i = 2; used.has(out.toLowerCase()); i++) out = `${base}_${i}${ext}`;
    used.add(out.toLowerCase());
    return out;
  });
}
