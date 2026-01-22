import { Injectable } from '@nestjs/common';
import puppeteer from 'puppeteer';

export type SubmissionForPdf = {
  id: number;
  fullName: string;
  email: string;
  department: string;
  message: string | null;
  acceptedConfidentiality: boolean;
  acceptedTerms: boolean;
  wantsNewsletter: boolean;
  createdAt: Date;
};

@Injectable()
export class PdfService {
  private renderHtml(s: SubmissionForPdf): string {
    const esc = (v: string) =>
      v
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

    const created = new Date(s.createdAt).toLocaleString('fr-FR');

    return `
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Submission #${s.id}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; padding: 28px; color: #111; }
    h1 { font-size: 20px; margin: 0 0 16px 0; }
    .meta { font-size: 12px; color: #444; margin-bottom: 18px; }
    table { width: 100%; border-collapse: collapse; }
    td { vertical-align: top; padding: 10px 12px; border: 1px solid #ddd; font-size: 13px; }
    td.key { width: 28%; font-weight: bold; background: #f7f7f7; }
    .badge { display: inline-block; padding: 3px 8px; border-radius: 999px; border: 1px solid #ccc; font-size: 12px; }
    .footer { margin-top: 18px; font-size: 11px; color: #555; }
  </style>
</head>
<body>
  <h1>Reponse au formulaire (ID #${s.id})</h1>
  <div class="meta">Soumis le ${esc(created)}</div>

  <table>
    <tr><td class="key">Nom complet</td><td>${esc(s.fullName)}</td></tr>
    <tr><td class="key">Email</td><td>${esc(s.email)}</td></tr>
    <tr><td class="key">Departement</td><td>${esc(s.department)}</td></tr>
    <tr><td class="key">Message</td><td>${esc(s.message ?? '')}</td></tr>
    <tr><td class="key">Confidentialite acceptee</td><td><span class="badge">${s.acceptedConfidentiality ? 'Oui' : 'Non'}</span></td></tr>
    <tr><td class="key">Conditions acceptees</td><td><span class="badge">${s.acceptedTerms ? 'Oui' : 'Non'}</span></td></tr>
    <tr><td class="key">Newsletter</td><td><span class="badge">${s.wantsNewsletter ? 'Oui' : 'Non'}</span></td></tr>
  </table>

  <div class="footer">Document genere automatiquement.</div>
</body>
</html>
    `.trim();
  }

  async generateSubmissionPdf(s: SubmissionForPdf): Promise<Buffer> {
    const html = this.renderHtml(s);

    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });
      const pdf = await page.pdf({ format: 'A4', printBackground: true });
      return Buffer.from(pdf);
    } finally {
      await browser.close();
    }
  }
}
