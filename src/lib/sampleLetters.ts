import type { SampleLetter } from '../types.ts';

export const SAMPLE_LETTERS: SampleLetter[] = [
  {
    id: 'finanzamt-mahnung',
    authorityTag: 'Finanzamt',
    title: 'Nachforderung & Zahlungserinnerung',
    subtitle: 'Einkommensteuerbescheid with 14-day payment notice',
    rawText: `FINANZAMT ÖSTERREICH
Dienststelle Wien 1/23
Marxergasse 4, 1030 Wien
Steuernummer: 09 123/4567
Datum: 19.11.2026

BESCHEID / ZAHLUNGSERINNERUNG
Einkommensteuer 2025 — Rückstand

Sehr geehrte(r) Steuerpflichtige(r),

gemäß Ihrem Einkommensteuerbescheid 2025 vom 14.10.2026 ergibt sich eine noch offene Abgabenschuldigkeit in Höhe von EUR 486,40.
Da bis zum bisherigen Fälligkeitstermin kein vollständiger Zahlungseingang verzeichnet wurde, ersuchen wir Sie, den offenen Betrag bis spätestens 04.12.2026 auf das unten angeführte Konto zu entrichten:

IBAN: AT48 0100 0000 0550 1234
Verwendungszweck: 09-123/4567 ESt 2025

Bei nicht fristgerechter Entrichtung wird gemäß § 217 Bundesabgabenordnung (BAO) ein Säumniszuschlag in Höhe von 2 % des nicht zeitgerecht entrichteten Abgabenbetrages festgesetzt, und es können weitere Einbringungsmaßnahmen (Mahnung, Exekution) erfolgen.

Sollten Sie zur Zahlung vorübergehend nicht in der Lage sein, können Sie vor Ablauf der Frist über FinanzOnline ein Ansuchen um Zahlungserleichterung (Ratenzahlung oder Stundung) einbringen.

Rechtsmittelbelehrung: Gegen einen Bescheid steht Ihnen innerhalb eines Monats ab Zustellung das Recht der Beschwerde zu.`,
  },
  {
    id: 'magistrat-meldebestaetigung',
    authorityTag: 'Magistrat / MA 35',
    title: 'Aufforderung zur Nachreichung',
    subtitle: 'Missing document request for residence permit renewal',
    rawText: `MAGISTRAT DER STADT WIEN
Magistratsabteilung 35 – Einwanderung und Staatsbürgerschaft
Dresdner Straße 93, 1200 Wien
Geschäftszahl: MA35-9/448120-2026
Datum: 20.11.2026

VERSTÄNDIGUNG VOM ERGEBNIS DER BEWEISAUFNAHME / NACHREICHUNG

Sehr geehrte Antragstellerin, sehr geehrter Antragsteller,

bezugnehmend auf Ihren Verlängerungsantrag vom 03.11.2026 wird Ihnen mitgeteilt, dass für die weitere Bearbeitung noch folgende Unterlagen benötigt werden:
1. Aktuelle Einkommensnachweise (Lohnzettel) der letzten drei Monate (August, September, Oktober 2026)
2. Aktueller Versicherungsdatenauszug der Österreichischen Gesundheitskasse (ÖGK)

Bitte übermitteln Sie diese Unterlagen innerhalb von zwei Wochen ab Zustellung dieses Schreibens, spätestens jedoch bis 11.12.2026, per E-Mail an referat-einwanderung@ma35.wien.gv.at unter Angabe der Geschäftszahl MA35-9/448120-2026.

Hinweis: Sollten die angeforderten Unterlagen nicht fristgerecht einlangen, muss auf Basis der bisher vorliegenden Aktenlage entschieden werden, was zu einer Abweisung Ihres Antrages führen kann. Eine Zahlung ist derzeit nicht zu leisten.`,
  },
  {
    id: 'oegk-gutschrift',
    authorityTag: 'ÖGK',
    title: 'Kostenerstattung Bescheid',
    subtitle: 'Health insurance reimbursement confirmation (info only)',
    rawText: `ÖSTERREICHISCHE GESUNDHEITSKASSE (ÖGK)
Landesstelle Wien
Wienerbergstraße 15–19, 1100 Wien
Versicherungsnummer: 4182 140590
Datum: 23.11.2026

MITTEILUNG ÜBER KOSTENERSTATTUNG

Sehr geehrte Versicherte,

Ihr Antrag auf Kostenerstattung für die Wahlarzt-Rechnung vom 02.11.2026 (Dr. med. Bauer) wurde positiv geprüft.
Von dem eingereichten Rechnungsbetrag in Höhe von EUR 140,00 wird gemäß Satzung der ÖGK ein Betrag von EUR 84,20 erstattet.

Der Betrag von EUR 84,20 wird innerhalb von 10 Werktagen automatisch auf Ihr bei uns hinterlegtes Bankkonto überwiesen.

Sie müssen nichts weiter veranlassen. Dieses Schreiben dient lediglich Ihrer Information.`,
  },
];
