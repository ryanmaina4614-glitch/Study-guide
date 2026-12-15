import { jsPDF } from 'jspdf';
import { TimetableUnitMeta, UnitGuideContent } from '../data/unitsData';
import { UploadedStudyDoc } from './studyProfile';

interface PdfCursor {
  doc: jsPDF;
  y: number;
  pageWidth: number;
  pageHeight: number;
  marginX: number;
  contentWidth: number;
}

const THEME_ACCENT_RGB: Record<string, [number, number, number]> = {
  'comm-skills': [154, 52, 18],
  'math-it': [6, 95, 70],
  'computer-society': [55, 48, 163],
  'prog-methodology': [15, 118, 110],
  'foundations-it': [146, 64, 14],
  'dev-studies': [63, 98, 18],
};

function ensureSpace(ctx: PdfCursor, needed: number) {
  if (ctx.y + needed > ctx.pageHeight - 18) {
    ctx.doc.addPage();
    ctx.y = 18;
  }
}

export function generateUnitExamPdf(
  meta: TimetableUnitMeta,
  content: UnitGuideContent,
  uploadedDocs: UploadedStudyDoc[] = []
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2;
  const accent = THEME_ACCENT_RGB[meta.id] ?? [30, 58, 138];

  const ctx: PdfCursor = {
    doc,
    y: 18,
    pageWidth,
    pageHeight,
    marginX,
    contentWidth,
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...accent);
  doc.text('SEMESTER EXAM REVISION GUIDE', marginX, ctx.y);
  ctx.y += 6.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(15, 23, 42);
  doc.text(meta.title, marginX, ctx.y);
  ctx.y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`${meta.lecturer} | ${meta.day} ${meta.time} | ${meta.venue}`, marginX, ctx.y);
  ctx.y += 4;

  doc.setDrawColor(...accent);
  doc.setLineWidth(0.7);
  doc.line(marginX, ctx.y, pageWidth - marginX, ctx.y);
  ctx.y += 6;

  for (const sec of content.sections) {
    ensureSpace(ctx, 18);
    ctx.y += 3;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...accent);
    doc.text(`${sec.number}. ${sec.title}`, marginX, ctx.y);
    ctx.y += 2.5;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.line(marginX, ctx.y, pageWidth - marginX, ctx.y);
    ctx.y += 5;

    if (sec.overview) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      const lines = doc.splitTextToSize(sec.overview, contentWidth) as string[];
      ensureSpace(ctx, lines.length * 4.6 + 2);
      for (const line of lines) {
        doc.text(line, marginX, ctx.y);
        ctx.y += 4.6;
      }
      ctx.y += 1.5;
    }

    if (sec.table) {
      const colW = contentWidth / sec.table.headers.length;
      ensureSpace(ctx, 14);
      doc.setFillColor(241, 245, 249);
      doc.setDrawColor(203, 213, 225);
      doc.rect(marginX, ctx.y, contentWidth, 7, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.3);
      doc.setTextColor(15, 23, 42);
      sec.table.headers.forEach((h, i) => {
        doc.text(h, marginX + i * colW + 2, ctx.y + 4.8);
      });
      ctx.y += 7;

      for (const row of sec.table.rows) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.4);
        const wrapped = row.map((c) => doc.splitTextToSize(c, colW - 4) as string[]);
        const maxL = Math.max(...wrapped.map((w) => w.length));
        const rowH = maxL * 4.2 + 4;
        ensureSpace(ctx, rowH + 2);
        doc.setDrawColor(203, 213, 225);
        doc.rect(marginX, ctx.y, contentWidth, rowH, 'S');
        wrapped.forEach((lines, colIdx) => {
          if (colIdx > 0) doc.line(marginX + colIdx * colW, ctx.y, marginX + colIdx * colW, ctx.y + rowH);
          doc.setFont('helvetica', colIdx === 0 ? 'bold' : 'normal');
          doc.setTextColor(colIdx === 0 ? 15 : 51, colIdx === 0 ? 23 : 65, colIdx === 0 ? 42 : 85);
          lines.forEach((l, li) => {
            doc.text(l, marginX + colIdx * colW + 2, ctx.y + 4.8 + li * 4.2);
          });
        });
        ctx.y += rowH;
      }
      ctx.y += 3;
    }

    if (sec.codeBlock) {
      const cLines = sec.codeBlock.split('\n');
      const blockH = cLines.length * 4.3 + 6;
      ensureSpace(ctx, blockH + 3);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(marginX, ctx.y - 1, contentWidth, blockH, 1.5, 1.5, 'FD');
      doc.setFont('courier', 'normal');
      doc.setFontSize(8.4);
      doc.setTextColor(15, 23, 42);
      let cy = ctx.y + 3.5;
      for (const cl of cLines) {
        doc.text(cl, marginX + 3, cy);
        cy += 4.3;
      }
      ctx.y += blockH + 3;
    }

    if (sec.bullets) {
      for (const b of sec.bullets) {
        const text = `${b.lead}: ${b.text}`;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.3);
        const lines = doc.splitTextToSize(text, contentWidth - 4) as string[];
        ensureSpace(ctx, lines.length * 4.5 + 2);
        doc.setFillColor(...accent);
        doc.circle(marginX + 1.2, ctx.y - 1.1, 0.65, 'F');
        doc.setTextColor(51, 65, 85);
        for (const l of lines) {
          doc.text(l, marginX + 4, ctx.y);
          ctx.y += 4.5;
        }
        ctx.y += 1;
      }
    }
  }

  // Exam traps box
  if (content.examTraps.length > 0) {
    const trapLines = content.examTraps.flatMap((t, idx) =>
      doc.splitTextToSize(`${idx + 1}. ${t}`, contentWidth - 8) as string[]
    );
    const boxH = trapLines.length * 4.4 + 9;
    ensureSpace(ctx, boxH + 4);
    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(180, 83, 9);
    doc.roundedRect(marginX, ctx.y, contentWidth, boxH, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(180, 83, 9);
    doc.text('HIGH-PRIORITY EXAM TRAPS', marginX + 4, ctx.y + 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    doc.setTextColor(15, 23, 42);
    let ty = ctx.y + 9.5;
    for (const tl of trapLines) {
      doc.text(tl, marginX + 4, ty);
      ty += 4.4;
    }
    ctx.y += boxH + 4;
  }

  if (uploadedDocs.length > 0) {
    ensureSpace(ctx, 14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...accent);
    doc.text('Uploaded Course Notes', marginX, ctx.y);
    ctx.y += 6;
    for (const udoc of uploadedDocs) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(`${udoc.title} (${udoc.fileName})`, marginX, ctx.y);
      ctx.y += 5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);
      for (const pt of udoc.summaryPoints) {
        const lines = doc.splitTextToSize(`• ${pt}`, contentWidth - 4) as string[];
        ensureSpace(ctx, lines.length * 4.4 + 2);
        for (const l of lines) {
          doc.text(l, marginX + 2, ctx.y);
          ctx.y += 4.4;
        }
      }
      ctx.y += 2;
    }
  }

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(`${meta.title} — Revision Guide`, marginX, pageHeight - 10);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - marginX, pageHeight - 10, { align: 'right' });
  }

  const slug = meta.title.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
  doc.save(`${slug}-Revision-Guide.pdf`);
}
