import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import PDFDocument from 'pdfkit';
import type { LetterAnalysis } from '../src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface PdfExportLabels {
  languageName: string;
  documentLabel: string;
  generatedDate: string;
  whatIsThis: string;
  senderLabel: string;
  refLabel: string;
  deadline: string;
  countdownText: string | null;
  noDeadline: string;
  ifMissedLabel: string;
  money: string;
  moneyDirectionLabel: string;
  ibanLabel: string;
  paymentRefLabel: string;
  nextSteps: string;
  glossary: string;
  unclearTitle: string;
  legalHelpTitle: string;
  footerDisclaimer: string;
}

function resolveFont(fileName: string): string {
  const bundled = path.resolve(__dirname, '..', 'fonts', fileName);
  if (fs.existsSync(bundled)) return bundled;
  const dejavu = path.resolve('/usr/share/fonts/truetype/dejavu', fileName);
  if (fs.existsSync(dejavu)) return dejavu;
  const jetbrains = path.resolve('/usr/share/fonts/truetype/jetbrains-mono', fileName);
  if (fs.existsSync(jetbrains)) return jetbrains;
  throw new Error(`Required PDF font not found: ${fileName}`);
}

export function buildExplanationPdfBuffer(
  analysis: LetterAnalysis,
  labels: PdfExportLabels,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const fontRegular = resolveFont('DejaVuSans.ttf');
    const fontBold = resolveFont('DejaVuSans-Bold.ttf');
    const fontMono = resolveFont('JetBrainsMono-Regular.ttf');

    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 48, bottom: 20, left: 48, right: 48 },
      bufferPages: true,
      info: {
        Title: `Amtsdeutsch Decoder - ${analysis.whatIsThis.sender}`,
        Author: 'Amtsdeutsch Decoder',
      },
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.registerFont('Sans', fontRegular);
    doc.registerFont('SansBold', fontBold);
    doc.registerFont('Mono', fontMono);

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const margin = 48;
    const contentWidth = pageWidth - margin * 2;
    const bottomLimit = pageHeight - 58;

    let y = 24;

    const drawTopStripe = () => {
      const third = pageWidth / 3;
      doc.save();
      doc.rect(0, 0, third, 5).fill('#C8102E');
      doc.rect(third, 0, third, 5).fill('#FFFFFF');
      doc.rect(third * 2, 0, third + 1, 5).fill('#C8102E');
      doc.restore();
    };

    const ensureSpace = (needed: number) => {
      if (y + needed > bottomLimit) {
        doc.addPage();
        drawTopStripe();
        y = 32;
      }
    };

    drawTopStripe();

    // Header
    doc.font('SansBold').fontSize(15).fillColor('#1C1917').text('Amtsdeutsch Decoder', margin, y, {
      width: contentWidth * 0.65,
    });
    doc.font('Mono').fontSize(8.5).fillColor('#78716C').text(
      `${labels.languageName} · ${labels.generatedDate}`,
      margin + contentWidth * 0.5,
      y + 4,
      { width: contentWidth * 0.5, align: 'right' },
    );
    y += 22;

    if (labels.documentLabel) {
      doc.font('Sans').fontSize(9.5).fillColor('#57534E').text(labels.documentLabel, margin, y, {
        width: contentWidth,
      });
      y = doc.y + 8;
    } else {
      y += 4;
    }

    doc.moveTo(margin, y).lineTo(pageWidth - margin, y).lineWidth(0.75).strokeColor('#E7E5E4').stroke();
    y += 14;

    // 1. Urgency Banner
    const urgencyPalette = {
      red: { fill: '#FEF2F2', border: '#FECACA', accent: '#C8102E' },
      yellow: { fill: '#FFFBEB', border: '#FDE68A', accent: '#B45309' },
      green: { fill: '#ECFDF5', border: '#A7F3D0', accent: '#047857' },
    }[analysis.urgency] ?? { fill: '#F5F5F4', border: '#E7E5E4', accent: '#1C1917' };

    const urgencyTitleH = doc
      .font('SansBold')
      .fontSize(13)
      .heightOfString(analysis.urgencyLabel, { width: contentWidth - 28 });
    const urgencyReasonH = doc
      .font('Sans')
      .fontSize(9.5)
      .heightOfString(analysis.urgencyReason, { width: contentWidth - 28, lineGap: 2 });
    const urgencyBoxH = 14 + urgencyTitleH + 4 + urgencyReasonH + 14;

    ensureSpace(urgencyBoxH);
    doc
      .roundedRect(margin, y, contentWidth, urgencyBoxH, 8)
      .fillAndStroke(urgencyPalette.fill, urgencyPalette.border);

    doc
      .font('SansBold')
      .fontSize(13)
      .fillColor(urgencyPalette.accent)
      .text(analysis.urgencyLabel, margin + 14, y + 13, { width: contentWidth - 28 });
    doc
      .font('Sans')
      .fontSize(9.5)
      .fillColor('#1C1917')
      .text(analysis.urgencyReason, margin + 14, y + 13 + urgencyTitleH + 4, {
        width: contentWidth - 28,
        lineGap: 2,
      });
    y += urgencyBoxH + 12;

    // 2. What is this?
    const cardPad = 14;
    const innerW = contentWidth - cardPad * 2;
    const senderH = doc.font('SansBold').fontSize(10.5).heightOfString(analysis.whatIsThis.sender, { width: innerW });
    const summaryH = doc.font('Sans').fontSize(10).heightOfString(analysis.whatIsThis.summary, { width: innerW, lineGap: 2.5 });
    const refText = analysis.whatIsThis.referenceNumber
      ? `${labels.refLabel}: ${analysis.whatIsThis.referenceNumber}`
      : '';
    const refH = refText
      ? doc.font('Mono').fontSize(8.5).heightOfString(refText, { width: innerW }) + 8
      : 0;

    const whatBoxH = cardPad + 16 + 10 + 12 + senderH + 8 + summaryH + refH + cardPad;
    ensureSpace(whatBoxH);

    doc.roundedRect(margin, y, contentWidth, whatBoxH, 8).fillAndStroke('#FFFFFF', '#E7E5E4');
    doc.font('SansBold').fontSize(10.5).fillColor('#1C1917').text(labels.whatIsThis, margin + cardPad, y + cardPad, {
      width: innerW * 0.55,
    });
    doc
      .font('Sans')
      .fontSize(8.5)
      .fillColor('#78716C')
      .text(analysis.whatIsThis.senderCategory, margin + cardPad + innerW * 0.45, y + cardPad + 1, {
        width: innerW * 0.55,
        align: 'right',
      });

    let curY = y + cardPad + 20;
    doc
      .moveTo(margin + cardPad, curY)
      .lineTo(margin + contentWidth - cardPad, curY)
      .lineWidth(0.5)
      .strokeColor('#F5F5F4')
      .stroke();
    curY += 8;

    doc.font('Sans').fontSize(8).fillColor('#78716C').text(labels.senderLabel, margin + cardPad, curY);
    curY += 11;
    doc.font('SansBold').fontSize(10.5).fillColor('#1C1917').text(analysis.whatIsThis.sender, margin + cardPad, curY, {
      width: innerW,
    });
    curY += senderH + 7;

    doc.font('Sans').fontSize(10).fillColor('#292524').text(analysis.whatIsThis.summary, margin + cardPad, curY, {
      width: innerW,
      lineGap: 2.5,
    });
    curY += summaryH;

    if (refText) {
      curY += 8;
      doc.font('Mono').fontSize(8.5).fillColor('#44403C').text(refText, margin + cardPad, curY, {
        width: innerW,
      });
    }

    y += whatBoxH + 12;

    // 3 & 4. Deadline & Money side-by-side
    const colGap = 12;
    const colW = (contentWidth - colGap) / 2;
    const colInnerW = colW - cardPad * 2;

    const deadlineDateStr = analysis.deadline.hasDeadline
      ? analysis.deadline.displayDate
      : labels.noDeadline;
    const deadlineDateH = doc.font('Mono').fontSize(11).heightOfString(deadlineDateStr, { width: colInnerW });
    const countdownH =
      analysis.deadline.hasDeadline && labels.countdownText
        ? doc.font('SansBold').fontSize(9).heightOfString(labels.countdownText, { width: colInnerW }) + 4
        : 0;
    const missedLabelH = analysis.deadline.hasDeadline ? 13 : 0;
    const missedBodyH = doc
      .font('Sans')
      .fontSize(9)
      .heightOfString(analysis.deadline.consequenceIfMissed, { width: colInnerW, lineGap: 2 });
    const deadlineBoxH =
      cardPad + 20 + 8 + deadlineDateH + countdownH + 6 + missedLabelH + missedBodyH + cardPad;

    const moneyAmountStr =
      analysis.money.direction === 'pay' || analysis.money.direction === 'receive'
        ? analysis.money.amountFormatted || ''
        : '';
    const moneyDirH = doc.font('Sans').fontSize(8.5).heightOfString(labels.moneyDirectionLabel, { width: colInnerW });
    const moneyAmtH = moneyAmountStr
      ? doc.font('Mono').fontSize(12.5).heightOfString(moneyAmountStr, { width: colInnerW }) + 6
      : 0;
    const moneyNotesH = doc.font('Sans').fontSize(9).heightOfString(analysis.money.notes, { width: colInnerW, lineGap: 2 });
    const ibanLine = analysis.money.iban ? `${labels.ibanLabel}: ${analysis.money.iban}` : '';
    const payRefLine = analysis.money.paymentReference
      ? `${labels.paymentRefLabel}: ${analysis.money.paymentReference}`
      : '';
    const ibanH = ibanLine ? doc.font('Mono').fontSize(8).heightOfString(ibanLine, { width: colInnerW }) + 6 : 0;
    const payRefH = payRefLine
      ? doc.font('Mono').fontSize(8).heightOfString(payRefLine, { width: colInnerW }) + 4
      : 0;
    const moneyBoxH =
      cardPad + 20 + 8 + moneyDirH + moneyAmtH + 6 + moneyNotesH + ibanH + payRefH + cardPad;

    const rowH = Math.max(deadlineBoxH, moneyBoxH);
    ensureSpace(rowH);

    // Draw Left (Deadline) Box
    doc.roundedRect(margin, y, colW, rowH, 8).fillAndStroke('#FFFFFF', '#E7E5E4');
    doc.font('SansBold').fontSize(10.5).fillColor('#1C1917').text(labels.deadline, margin + cardPad, y + cardPad, {
      width: colInnerW,
    });
    let dy = y + cardPad + 20;
    doc
      .moveTo(margin + cardPad, dy)
      .lineTo(margin + colW - cardPad, dy)
      .lineWidth(0.5)
      .strokeColor('#F5F5F4')
      .stroke();
    dy += 8;

    doc
      .font(analysis.deadline.hasDeadline ? 'Mono' : 'SansBold')
      .fontSize(analysis.deadline.hasDeadline ? 11 : 10)
      .fillColor('#1C1917')
      .text(deadlineDateStr, margin + cardPad, dy, { width: colInnerW });
    dy += deadlineDateH;

    if (analysis.deadline.hasDeadline && labels.countdownText) {
      dy += 4;
      doc.font('SansBold').fontSize(9).fillColor('#C8102E').text(labels.countdownText, margin + cardPad, dy, {
        width: colInnerW,
      });
      dy += countdownH - 4;
    }

    dy += 6;
    if (analysis.deadline.hasDeadline) {
      doc.font('SansBold').fontSize(8).fillColor('#78716C').text(labels.ifMissedLabel, margin + cardPad, dy, {
        width: colInnerW,
      });
      dy += 12;
    }
    doc.font('Sans').fontSize(9).fillColor('#44403C').text(analysis.deadline.consequenceIfMissed, margin + cardPad, dy, {
      width: colInnerW,
      lineGap: 2,
    });

    // Draw Right (Money) Box
    const rightX = margin + colW + colGap;
    doc.roundedRect(rightX, y, colW, rowH, 8).fillAndStroke('#FFFFFF', '#E7E5E4');
    doc.font('SansBold').fontSize(10.5).fillColor('#1C1917').text(labels.money, rightX + cardPad, y + cardPad, {
      width: colInnerW,
    });
    let my = y + cardPad + 20;
    doc
      .moveTo(rightX + cardPad, my)
      .lineTo(rightX + colW - cardPad, my)
      .lineWidth(0.5)
      .strokeColor('#F5F5F4')
      .stroke();
    my += 8;

    doc.font('Sans').fontSize(8.5).fillColor('#78716C').text(labels.moneyDirectionLabel, rightX + cardPad, my, {
      width: colInnerW,
    });
    my += moneyDirH;

    if (moneyAmountStr) {
      my += 4;
      const amtColor = analysis.money.direction === 'pay' ? '#C8102E' : '#047857';
      doc.font('Mono').fontSize(12.5).fillColor(amtColor).text(moneyAmountStr, rightX + cardPad, my, {
        width: colInnerW,
      });
      my += moneyAmtH - 4;
    }

    my += 6;
    doc.font('Sans').fontSize(9).fillColor('#44403C').text(analysis.money.notes, rightX + cardPad, my, {
      width: colInnerW,
      lineGap: 2,
    });
    my += moneyNotesH;

    if (ibanLine) {
      my += 6;
      doc.font('Mono').fontSize(8).fillColor('#1C1917').text(ibanLine, rightX + cardPad, my, {
        width: colInnerW,
      });
      my += ibanH - 6;
    }
    if (payRefLine) {
      my += 4;
      doc.font('Mono').fontSize(8).fillColor('#1C1917').text(payRefLine, rightX + cardPad, my, {
        width: colInnerW,
      });
    }

    y += rowH + 14;

    // 5. Next Steps
    if (analysis.nextSteps.length > 0) {
      const stepsMeasure = analysis.nextSteps.reduce((acc, step) => {
        return acc + doc.font('Sans').fontSize(9.5).heightOfString(step, { width: innerW - 18, lineGap: 2 }) + 8;
      }, 0);
      const stepsBoxH = cardPad + 22 + stepsMeasure + cardPad - 4;
      ensureSpace(Math.min(stepsBoxH, 120));

      doc.font('SansBold').fontSize(11).fillColor('#1C1917').text(labels.nextSteps, margin, y, {
        width: contentWidth,
      });
      y += 18;

      for (const step of analysis.nextSteps) {
        const stepH = doc.font('Sans').fontSize(9.5).heightOfString(step, { width: contentWidth - 20, lineGap: 2 });
        ensureSpace(stepH + 10);
        doc.rect(margin + 2, y + 2, 8.5, 8.5).lineWidth(0.9).strokeColor('#78716C').stroke();
        doc.font('Sans').fontSize(9.5).fillColor('#1C1917').text(step, margin + 18, y, {
          width: contentWidth - 20,
          lineGap: 2,
        });
        y += stepH + 8;
      }
      y += 8;
    }

    // 6. Glossary
    if (analysis.glossary.length > 0) {
      ensureSpace(46);
      doc.font('SansBold').fontSize(11).fillColor('#1C1917').text(labels.glossary, margin, y, {
        width: contentWidth,
      });
      y += 18;

      for (let i = 0; i < analysis.glossary.length; i += 1) {
        const entry = analysis.glossary[i];
        const termH = doc.font('SansBold').fontSize(9.5).heightOfString(entry.term, { width: contentWidth });
        const expH = doc.font('Sans').fontSize(9).heightOfString(entry.explanation, {
          width: contentWidth,
          lineGap: 2,
        });
        ensureSpace(termH + expH + 14);

        doc.font('SansBold').fontSize(9.5).fillColor('#1C1917').text(entry.term, margin, y, {
          width: contentWidth,
        });
        y += termH + 2;
        doc.font('Sans').fontSize(9).fillColor('#44403C').text(entry.explanation, margin, y, {
          width: contentWidth,
          lineGap: 2,
        });
        y += expH + 8;

        if (i < analysis.glossary.length - 1) {
          doc.moveTo(margin, y).lineTo(pageWidth - margin, y).lineWidth(0.5).strokeColor('#E7E5E4').stroke();
          y += 8;
        }
      }
      y += 8;
    }

    // Unclear Details Warning
    if (analysis.unclearDetails.length > 0) {
      const listH = analysis.unclearDetails.reduce(
        (acc, item) => acc + doc.font('Sans').fontSize(9).heightOfString(`• ${item}`, { width: innerW }) + 4,
        0,
      );
      const warnBoxH = cardPad + 16 + listH + cardPad;
      ensureSpace(warnBoxH);
      doc.roundedRect(margin, y, contentWidth, warnBoxH, 8).fillAndStroke('#FFFBEB', '#FDE68A');
      doc.font('SansBold').fontSize(9.5).fillColor('#92400E').text(labels.unclearTitle, margin + cardPad, y + cardPad, {
        width: innerW,
      });
      let wy = y + cardPad + 15;
      for (const item of analysis.unclearDetails) {
        const ih = doc.font('Sans').fontSize(9).heightOfString(`• ${item}`, { width: innerW });
        doc.font('Sans').fontSize(9).fillColor('#78350F').text(`• ${item}`, margin + cardPad, wy, {
          width: innerW,
        });
        wy += ih + 4;
      }
      y += warnBoxH + 12;
    }

    // Legal Help Recommendation
    if (analysis.recommendLegalHelp || analysis.urgency === 'red') {
      const reasonText = analysis.legalHelpReason || '';
      const titleH = doc.font('SansBold').fontSize(9.5).heightOfString(labels.legalHelpTitle, { width: innerW });
      const reasonH = reasonText
        ? doc.font('Sans').fontSize(9).heightOfString(reasonText, { width: innerW, lineGap: 2 }) + 4
        : 0;
      const legalBoxH = cardPad + titleH + reasonH + 14 + cardPad;
      ensureSpace(legalBoxH);

      doc.roundedRect(margin, y, contentWidth, legalBoxH, 8).fillAndStroke('#F5F5F4', '#E7E5E4');
      doc.font('SansBold').fontSize(9.5).fillColor('#1C1917').text(labels.legalHelpTitle, margin + cardPad, y + cardPad, {
        width: innerW,
      });
      let ly = y + cardPad + titleH + 4;
      if (reasonText) {
        doc.font('Sans').fontSize(9).fillColor('#44403C').text(reasonText, margin + cardPad, ly, {
          width: innerW,
          lineGap: 2,
        });
        ly += reasonH - 4 + 4;
      }
      doc.font('Mono').fontSize(8).fillColor('#C8102E').text('https://www.arbeiterkammer.at/beratung/index.html', margin + cardPad, ly, {
        width: innerW,
      });
    }

    // Stamp footer on every page
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i += 1) {
      doc.switchToPage(i);
      const footerY = pageHeight - 36;
      doc
        .moveTo(margin, footerY - 8)
        .lineTo(pageWidth - margin, footerY - 8)
        .lineWidth(0.5)
        .strokeColor('#E7E5E4')
        .stroke();
      doc
        .font('Sans')
        .fontSize(8)
        .fillColor('#78716C')
        .text(labels.footerDisclaimer, margin, footerY, {
          width: contentWidth * 0.78,
          lineBreak: false,
        });
      doc
        .font('Mono')
        .fontSize(8)
        .fillColor('#78716C')
        .text(`${i + 1} / ${range.count}`, margin + contentWidth * 0.78, footerY, {
          width: contentWidth * 0.22,
          align: 'right',
          lineBreak: false,
        });
    }

    doc.end();
  });
}
