import type { LetterAnalysis } from '../types.ts';
import type { UiCopy } from './i18n.ts';

function getDeadlineCountdown(isoDate: string | null, copy: UiCopy): string | null {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const [y, m, d] = isoDate.split('-').map(Number);
  const targetMidnight = new Date(y, m - 1, d).getTime();
  const daysDiff = Math.round((targetMidnight - todayMidnight) / (1000 * 60 * 60 * 24));
  if (daysDiff > 0) return copy.cards.daysLeft(daysDiff);
  if (daysDiff === 0) return copy.cards.dueToday;
  return copy.cards.daysOverdue(Math.abs(daysDiff));
}

function clampEncodedBody(rawBody: string, maxEncodedLength: number): string {
  if (encodeURIComponent(rawBody).length <= maxEncodedLength) {
    return rawBody;
  }
  let end = rawBody.length;
  while (end > 40 && encodeURIComponent(`${rawBody.slice(0, end)}…`).length > maxEncodedLength) {
    end = Math.floor(end * 0.88);
  }
  return `${rawBody.slice(0, end).trimEnd()}…`;
}

export function buildMailtoHref(analysis: LetterAnalysis, copy: UiCopy): string {
  const urgencyText = analysis.urgencyLabel || copy.urgencyLabels[analysis.urgency];
  const subjectTitle = analysis.whatIsThis.documentTitle || copy.cards.whatIsThis;
  const subject = `Amtsdeutsch Decoder — ${analysis.whatIsThis.sender}: ${subjectTitle} (${urgencyText})`;

  const countdown = analysis.deadline.hasDeadline
    ? getDeadlineCountdown(analysis.deadline.isoDate, copy)
    : null;
  const deadlineLine = analysis.deadline.hasDeadline
    ? countdown
      ? `${analysis.deadline.displayDate} (${countdown})`
      : analysis.deadline.displayDate
    : copy.cards.noDeadline;

  const moneyDirectionLabel =
    analysis.money.direction === 'pay'
      ? copy.cards.toPayLabel
      : analysis.money.direction === 'receive'
        ? copy.cards.toReceiveLabel
        : analysis.money.direction === 'none'
          ? copy.cards.noMoneyLabel
          : copy.cards.unclearMoneyLabel;

  const moneyLine =
    (analysis.money.direction === 'pay' || analysis.money.direction === 'receive') &&
    analysis.money.amountFormatted
      ? `${moneyDirectionLabel}: ${analysis.money.amountFormatted}`
      : moneyDirectionLabel;

  const lines: string[] = [
    `${urgencyText} — ${analysis.urgencyReason}`,
    '',
    `${copy.cards.whatIsThis}`,
    `${copy.cards.senderLabel}: ${analysis.whatIsThis.sender}`,
  ];

  if (analysis.whatIsThis.referenceNumber) {
    lines.push(`${copy.cards.refLabel}: ${analysis.whatIsThis.referenceNumber}`);
  }
  lines.push(analysis.whatIsThis.summary);

  lines.push('', `${copy.cards.deadline}: ${deadlineLine}`);
  if (analysis.deadline.consequenceIfMissed) {
    lines.push(`${copy.cards.ifMissedLabel}: ${analysis.deadline.consequenceIfMissed}`);
  }

  lines.push('', `${copy.cards.money}: ${moneyLine}`);
  if (analysis.money.notes) {
    lines.push(analysis.money.notes);
  }
  if (analysis.money.iban) {
    lines.push(`${copy.cards.ibanLabel}: ${analysis.money.iban}`);
  }
  if (analysis.money.paymentReference) {
    lines.push(`${copy.cards.paymentRefLabel}: ${analysis.money.paymentReference}`);
  }

  if (analysis.nextSteps.length > 0) {
    lines.push('', `${copy.cards.nextSteps}:`);
    analysis.nextSteps.forEach((step, idx) => {
      lines.push(`${idx + 1}. ${step}`);
    });
  }

  lines.push('', `--`, copy.footerDisclaimer);

  const safeBody = clampEncodedBody(lines.join('\n'), 1750);
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(safeBody)}`;
}
