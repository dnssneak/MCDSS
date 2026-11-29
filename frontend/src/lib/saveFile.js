// Downloads a file that was loaded with the user's access token. A plain link cannot send one.
export function saveFile(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  // Some browsers start the download a moment later, so keep the file until then.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
