/**
 * Infrastructure - PDF Export Context
 * Service de génération PDF avec Puppeteer
 */

import { Injectable } from '@nestjs/common';
import puppeteer from 'puppeteer';
import type { IPdfService, IPdfGenerationOptions } from '../../../core/shared/interfaces/puppeteer.interfaces';

@Injectable()
export class PdfGeneratorService implements IPdfService {
  async generateFromHtml(html: string, options: IPdfGenerationOptions = {}): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });

      const pdfBuffer = await page.pdf({
        format: options.format || 'A4',
        landscape: options.landscape || false,
        margin: options.margin || { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' },
        printBackground: options.printBackground ?? true,
      });

      await page.close();
      return pdfBuffer;
    } finally {
      await browser.close();
    }
  }

  async generateFromUrl(url: string, options: IPdfGenerationOptions = {}): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.goto(url, { waitUntil: 'networkidle0' });

      const pdfBuffer = await page.pdf({
        format: options.format || 'A4',
        landscape: options.landscape || false,
        margin: options.margin || { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' },
        printBackground: options.printBackground ?? true,
      });

      await page.close();
      return pdfBuffer;
    } finally {
      await browser.close();
    }
  }

  async renderHtml(options: any): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setViewport(options.viewport || { width: 1920, height: 1080 });
      await page.setContent(options.html, { waitUntil: 'networkidle0' });

      const screenshot = await page.screenshot({ type: 'png' });
      await page.close();
      return screenshot;
    } finally {
      await browser.close();
    }
  }

  async generateSubmissionPdf(submission: any): Promise<Buffer> {
    const html = this.generateSubmissionHtml(submission);
    return this.generateFromHtml(html, {
      format: 'A4',
      landscape: false,
      margin: { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' },
      printBackground: true,
    });
  }

  async generateReportPdf(data: any): Promise<Buffer> {
    const html = this.generateReportHtml(data);
    return this.generateFromHtml(html, {
      format: 'A4',
      landscape: true,
      margin: { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' },
      printBackground: true,
    });
  }

  private generateSubmissionHtml(submission: any): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>Submission ${submission.id}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #333; }
            .section { margin: 20px 0; padding: 10px; border-left: 3px solid #007bff; }
          </style>
        </head>
        <body>
          <h1>Chemical Product Request #${submission.id}</h1>
          <div class="section">
            <h2>Requester Information</h2>
            <p><strong>Name:</strong> ${submission.requesterName}</p>
            <p><strong>Department:</strong> ${submission.department}</p>
            <p><strong>Project:</strong> ${submission.projectName}</p>
          </div>
          <div class="section">
            <h2>Product Information</h2>
            <p><strong>Commercial Name:</strong> ${submission.commercialName}</p>
            <p><strong>Chemical Name:</strong> ${submission.chemicalName}</p>
            <p><strong>Urgency:</strong> ${submission.urgency}</p>
          </div>
          <div class="section">
            <p><strong>Created:</strong> ${submission.createdAt.toLocaleString()}</p>
          </div>
        </body>
      </html>
    `;
  }

  private generateReportHtml(data: any): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            th { background-color: #007bff; color: white; }
          </style>
        </head>
        <body>
          <h1>Report</h1>
          <p>${JSON.stringify(data, null, 2)}</p>
        </body>
      </html>
    `;
  }
}
