export function decodeHtml(str) {
  // OpenTDB sering mengirim HTML entities
  const txt = document.createElement("textarea");
  txt.innerHTML = str;
  return txt.value;
}
