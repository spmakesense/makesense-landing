"use client";

import type { TextItem } from "./g4";

export const MAX_PDF_BYTES = 20 * 1024 * 1024;

export interface PdfExtraction {
  items: TextItem[];
  pages: number;
  /** true when no page has a text layer (a scanned document). OCR is not run. */
  noText: boolean;
}

/**
 * Reads the text layer of a PDF in the browser with pdf.js. The file never leaves this device.
 * The document is treated as untrusted data: scripting is disabled and only text positions are read.
 */
export async function extractPdfText(file: File): Promise<PdfExtraction> {
  if (file.size > MAX_PDF_BYTES) throw new Error("הקובץ גדול מ-20MB.");
  const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  if (String.fromCharCode(...head) !== "%PDF-") throw new Error("הקובץ אינו PDF.");
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data, isEvalSupported: false, enableXfa: false }).promise;
  const items: TextItem[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const content = await page.getTextContent();
    for (const it of content.items) {
      if (!("str" in it)) continue;
      items.push({ str: it.str, x: it.transform[4] as number, y: it.transform[5] as number, width: it.width, page: n });
    }
  }
  const pages = doc.numPages;
  await doc.destroy();
  return { items, pages, noText: items.every((i) => i.str.trim() === "") };
}
