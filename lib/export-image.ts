const namespace = "http://www.w3.org/2000/svg";

export type ImageScale = 1 | 2 | 3;

export function makeSvg(svg: SVGSVGElement, transparent: boolean): Blob {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.querySelectorAll("[data-highlight]").forEach((element) => element.remove());
  clone.querySelector("[data-viewport]")?.removeAttribute("transform");
  const color = /^var\(--diagram-[A-Za-z]+,\s*(#[a-f\d]+)\)$/i;
  for (const element of [clone, ...clone.querySelectorAll("*")]) {
    for (const attribute of Array.from(element.attributes)) {
      if (attribute.name === "class" || attribute.name.startsWith("data-") || attribute.name.startsWith("aria-")) {
        element.removeAttribute(attribute.name);
      } else {
        const fallback = attribute.value.match(color)?.[1];
        if (fallback) element.setAttribute(attribute.name, fallback);
      }
    }
  }
  if (!transparent) {
    const rect = document.createElementNS(namespace, "rect");
    rect.setAttribute("width", "100%");
    rect.setAttribute("height", "100%");
    rect.setAttribute("fill", "#ffffff");
    clone.insertBefore(rect, clone.querySelector("g"));
  }
  return new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml;charset=utf-8" });
}

export async function makePng(svg: SVGSVGElement, transparent: boolean, scale: ImageScale): Promise<Blob> {
  const url = URL.createObjectURL(makeSvg(svg, transparent));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    const factor = Math.min(scale, 16_384 / Math.max(image.width, image.height), Math.sqrt(16_000_000 / (image.width * image.height)));
    canvas.width = Math.max(1, Math.round(image.width * factor));
    canvas.height = Math.max(1, Math.round(image.height * factor));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is unavailable.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) => canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("PNG encoding failed."));
    }, "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(text); return; } catch { /* Try the legacy selection API. */ }
  }
  const active = document.activeElement as HTMLElement | null;
  const input = document.createElement("textarea");
  input.className = "clipboard-buffer";
  input.value = text;
  document.body.append(input);
  input.select();
  try {
    if (!document.execCommand("copy")) throw new Error("Clipboard is unavailable.");
  } finally {
    input.remove();
    active?.focus();
  }
}
