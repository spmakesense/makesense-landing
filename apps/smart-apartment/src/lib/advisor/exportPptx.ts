"use client";

import { ADVISOR } from "../brand";
import { exportFileName, ILLUSTRATION_NOTE, SCHEDULE_COLUMNS, SCHEDULE_DISCLAIMER, todayHe, UNIT_COLUMNS, unitsFor } from "./exportShared";
import type { PresentationModel } from "./presentation";

/**
 * Builds an editable PowerPoint file in the browser (pptxgenjs, loaded on demand). Nothing is uploaded anywhere.
 * Input is the allow-listed PresentationModel only. RTL: every paragraph is rtl, and table columns are passed in
 * reverse so the first logical column sits on the right.
 */
const C = { brand: "004AAD", deep: "00377D", teal: "08798B", turq: "20AFC2", cyan: "DDF3F7", ink: "17334D", ink2: "526273", line: "DFE6EE", page: "F4F7FB", white: "FFFFFF", pos: "247453", sun: "F5B82E" };
const FONT = "Arial"; // Hebrew-capable on every machine that opens the file.
const W = 13.333;
const H = 7.5;
const M = 0.6;

async function logoDataUrl(): Promise<string | null> {
  try {
    const res = await fetch("/brand/logo-mark-white.png");
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(typeof r.result === "string" ? r.result : null);
      r.onerror = () => resolve(null);
      r.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function exportPptx(m: PresentationModel): Promise<void> {
  const { default: PptxGenJS } = await import("pptxgenjs");
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.rtlMode = true;
  pptx.author = `${ADVISOR.name} · ${ADVISOR.brand}`;
  pptx.company = ADVISOR.brand;
  pptx.title = `מצגת ייעוץ${m.clientLabel ? ` · ${m.clientLabel}` : ""}`;
  const logo = await logoDataUrl();
  const t = { fontFace: FONT, rtlMode: true, align: "right" as const, lang: "he-IL" };
  const total = m.slides.length + 1;

  // Cover
  const cover = pptx.addSlide();
  cover.background = { color: C.deep };
  cover.addShape(pptx.ShapeType.rect, { x: 0, y: H - 0.35, w: W, h: 0.35, fill: { color: C.turq } });
  cover.addShape(pptx.ShapeType.rect, { x: 0, y: H - 0.35, w: W * 0.45, h: 0.35, fill: { color: C.brand } });
  if (logo) cover.addImage({ data: logo, x: W - M - 2.4, y: 0.6, w: 2.4, h: 0.88 });
  cover.addText("סיכום פגישת ייעוץ", { ...t, x: M, y: 2.2, w: W - 2 * M, h: 1, fontSize: 44, bold: true, color: C.white });
  cover.addText([m.clientLabel, m.projectName].filter(Boolean).join(" · ") || "—", { ...t, x: M, y: 3.25, w: W - 2 * M, h: 0.6, fontSize: 24, color: C.cyan });
  cover.addText(todayHe(), { ...t, x: M, y: 3.9, w: W - 2 * M, h: 0.5, fontSize: 16, color: C.cyan });
  cover.addText(`${ADVISOR.name} · ${ADVISOR.title}`, { ...t, x: M, y: 5.6, w: W - 2 * M, h: 0.5, fontSize: 18, bold: true, color: C.white });
  cover.addText(`${m.verification} ${ILLUSTRATION_NOTE}`, { ...t, x: M, y: 6.2, w: W - 2 * M, h: 0.5, fontSize: 11, color: C.cyan });

  m.slides.forEach((s, idx) => {
    const sl = pptx.addSlide();
    sl.background = { color: C.page };
    sl.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.12, fill: { color: C.brand } });
    sl.addText(`${idx + 2} / ${total}`, { ...t, align: "left", x: M, y: 0.35, w: 1.5, h: 0.4, fontSize: 12, color: C.ink2 });
    sl.addText([m.clientLabel, m.projectName].filter(Boolean).join(" · "), { ...t, x: M + 1.5, y: 0.35, w: W - 2 * M - 1.5, h: 0.4, fontSize: 12, color: C.teal, bold: true });
    sl.addText(s.label, { ...t, x: M, y: 0.75, w: W - 2 * M, h: 0.8, fontSize: 32, bold: true, color: C.ink });
    sl.addShape(pptx.ShapeType.rect, { x: W - M - 1.2, y: 1.55, w: 1.2, h: 0.06, fill: { color: C.turq } });
    sl.addText(`${m.verification} ${ILLUSTRATION_NOTE}`, { ...t, x: M, y: H - 0.55, w: W - 2 * M, h: 0.35, fontSize: 10, color: C.ink2 });
    const top = 1.85;
    const bodyH = H - top - 0.75;

    const table = (header: string[], rows: string[][], y = top, fontSize = 13) => {
      // Reverse each row so that column 1 is on the right (RTL reading order).
      const head = [...header].reverse().map((h) => ({ text: h, options: { ...t, bold: true, color: C.white, fill: { color: C.brand }, fontSize } }));
      const body = rows.map((r, i) => [...r].reverse().map((c) => ({ text: c, options: { ...t, color: C.ink, fill: { color: i % 2 ? C.page : C.white }, fontSize } })));
      sl.addTable([head, ...body], { x: M, y, w: W - 2 * M, border: { type: "solid", pt: 0.75, color: C.line }, rowH: 0.42, autoPage: false });
    };

    switch (s.key) {
      case "summary": {
        const bw = (W - 2 * M - 0.4) / 2;
        const bh = (bodyH - 0.4) / 2;
        m.summary.forEach((x, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const bx = W - M - bw - col * (bw + 0.4);
          const by = top + row * (bh + 0.4);
          sl.addShape(pptx.ShapeType.roundRect, { x: bx, y: by, w: bw, h: bh, fill: { color: C.brand }, rectRadius: 0.15 });
          sl.addText(x.label, { ...t, x: bx + 0.3, y: by + 0.25, w: bw - 0.6, h: 0.5, fontSize: 16, color: C.cyan });
          sl.addText(x.value, { ...t, x: bx + 0.3, y: by + 0.8, w: bw - 0.6, h: 0.9, fontSize: 36, bold: true, color: C.white });
        });
        break;
      }
      case "ranked":
      case "compare":
      case "shortlist": {
        const units = unitsFor(m, s.key);
        let y = top;
        if (s.key === "shortlist") {
          sl.addText(`הבחירה הבאה: ${m.nextChoice ?? "אין דירה פנויה ברשימה"} · ${m.selectionRisk}`, {
            ...t, x: M, y, w: W - 2 * M, h: 0.5, fontSize: 16, bold: true, color: C.deep, fill: { color: C.cyan },
          });
          y += 0.7;
        }
        if (units.length === 0) sl.addText("אין דירות להצגה.", { ...t, x: M, y, w: W - 2 * M, h: 0.5, fontSize: 16, color: C.ink2 });
        else table(UNIT_COLUMNS.map((c) => c.label), units.map((u, i) => UNIT_COLUMNS.map((c) => c.get(u, i))), y, 12);
        break;
      }
      case "schedule": {
        if (m.schedule.length === 0) {
          sl.addText("טרם הוגדר לוח תשלומים.", { ...t, x: M, y: top, w: W - 2 * M, h: 0.5, fontSize: 16, color: C.ink2 });
          break;
        }
        let y = top;
        if (m.scheduleFor) {
          sl.addText(m.scheduleFor, { ...t, x: M, y, w: W - 2 * M, h: 0.45, fontSize: 18, bold: true, color: C.deep });
          y += 0.55;
        }
        table(SCHEDULE_COLUMNS.map((c) => c.label), m.schedule.map((r) => SCHEDULE_COLUMNS.map((c) => c.get(r))), y, 14);
        const after = y + 0.42 * (m.schedule.length + 1) + 0.25;
        sl.addText([m.scheduleNote, SCHEDULE_DISCLAIMER].filter(Boolean).join(" "), { ...t, x: M, y: after, w: W - 2 * M, h: 0.6, fontSize: 12, color: C.ink2 });
        break;
      }
      case "documents": {
        const half = Math.ceil(m.documents.length / 2);
        const cw = (W - 2 * M - 0.4) / 2;
        m.documents.forEach((d, i) => {
          const col = i < half ? 0 : 1;
          const row = i < half ? i : i - half;
          sl.addText(`${d.ready ? "✓" : "○"}  ${d.label}${d.ready ? "" : " (לא מוכן)"}`, {
            ...t, x: W - M - cw - col * (cw + 0.4), y: top + row * 0.62, w: cw, h: 0.52, fontSize: 18,
            color: d.ready ? C.pos : C.ink, fill: { color: C.white }, line: { color: C.line, width: 0.75 },
          });
        });
        break;
      }
      case "notes": {
        sl.addText(m.clientNotes || "—", { ...t, x: M, y: top, w: W - 2 * M, h: bodyH - 0.8, fontSize: 22, color: C.ink, valign: "top", fill: { color: C.white }, line: { color: C.line, width: 0.75 }, margin: 0.25 });
        sl.addText(`${ADVISOR.name} · ${ADVISOR.title}`, { ...t, x: M, y: top + bodyH - 0.6, w: W - 2 * M, h: 0.45, fontSize: 16, bold: true, color: C.deep });
        break;
      }
    }
  });

  await pptx.writeFile({ fileName: exportFileName(m, "pptx") });
}
