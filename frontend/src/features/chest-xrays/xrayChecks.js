// The XR-03 checks, run in the browser as soon as a file is chosen, with the XR-06 to XR-09
// messages. The server runs the same checks again (backend/app/services/xray_checks.py), so
// keep the two in step (D2 in DECISIONS.md: PNG or JPEG, up to 10 MB, at least 1024 × 1024 px).
export const MAX_MEGABYTES = 10;
const MAX_BYTES = MAX_MEGABYTES * 1024 * 1024;
export const MIN_SIDE = 1024;
const EXTENSIONS = { PNG: ["png"], JPEG: ["jpg", "jpeg"] };

const MIN_SIZE = `${MIN_SIDE} × ${MIN_SIDE} px`;
export const LIMITS = `PNG or JPEG · up to ${MAX_MEGABYTES} MB · at least ${MIN_SIZE}`;
export const DAMAGED =
  "The file could not be opened as an image. It may be damaged or only partly copied. " +
  "Export it again and retry.";

export const formatMegabytes = (bytes) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const startsWith = (bytes, values) => values.every((value, index) => bytes[index] === value);

// The real file type, from the file's first bytes, whatever its name says.
async function findFormat(file) {
  const bytes = new Uint8Array(await file.slice(0, 132).arrayBuffer());
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "PNG";
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "JPEG";
  if (String.fromCharCode(...bytes.slice(128, 132)) === "DICM") return "DICOM";
  return null;
}

const getExtension = (name) => (name.includes(".") ? name.split(".").pop().toLowerCase() : "");

// Named .png or .jpg but not readable as either: shown as damaged (XR-08), because "must be PNG
// or JPEG" would contradict the name (DECISIONS.md, 9 Dec 2026).
const isFakeImage = (name, found) =>
  !found && Object.values(EXTENSIONS).flat().includes(getExtension(name));

function checkFormat(name, found) {
  const extension = getExtension(name);
  if (found === "DICOM" || extension === "dcm" || extension === "dicom") {
    return "This is a DICOM file. Chest X-rays must be PNG or JPEG.";
  }
  if (!found) {
    const shown = extension ? `a .${extension} file` : "not an image file";
    return `This is ${shown}. Chest X-rays must be PNG or JPEG.`;
  }
  if (!EXTENSIONS[found].includes(extension)) {
    return (
      `The file is a ${found} image but its name ends in .${extension || "(nothing)"}. ` +
      `Rename it to .${EXTENSIONS[found][0]} and retry.`
    );
  }
  return null;
}

// Returns { format, width, height, problem, kind }. "kind" picks the XR-06 to XR-09 look.
export async function checkFile(file) {
  const format = await findFormat(file);
  if (file.size > MAX_BYTES) {
    const found = formatMegabytes(file.size);
    const problem = `The file is ${found}. Chest X-rays must be ${MAX_MEGABYTES} MB or smaller.`;
    return { format, problem, kind: format === "PNG" || format === "JPEG" ? "image" : "format" };
  }
  if (isFakeImage(file.name, format)) return { format, problem: DAMAGED, kind: "damaged" };
  const formatProblem = checkFormat(file.name, format);
  if (formatProblem) return { format, problem: formatProblem, kind: "format" };
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return { format, problem: DAMAGED, kind: "damaged" };
  }
  const { width, height } = bitmap;
  bitmap.close();
  if (Math.min(width, height) < MIN_SIDE) {
    const found = `${width} × ${height} px`;
    const problem = `The image is ${found}. Chest X-rays must be at least ${MIN_SIZE}.`;
    return { format, width, height, problem, kind: "image" };
  }
  return { format, width, height, problem: null };
}
