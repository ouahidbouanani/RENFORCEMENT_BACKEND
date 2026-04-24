/**
 * Interfaces pour Puppeteer
 * Abstraction du rendu PDF via Puppeteer
 */

/**
 * Interface pour les options de génération PDF
 */
export interface IPdfGenerationOptions {
  format?: 'A4' | 'Letter' | 'A3' | 'A5' | 'A6' | 'A7' | 'A8' | 'A9' | 'A10';
  landscape?: boolean;
  margin?: {
    top?: number | string;
    right?: number | string;
    bottom?: number | string;
    left?: number | string;
  };
  scale?: number;
  displayHeaderFooter?: boolean;
  headerTemplate?: string;
  footerTemplate?: string;
  printBackground?: boolean;
  preferCSSPageSize?: boolean;
  timeout?: number;
}

/**
 * Interface pour les résultats de génération PDF
 */
export interface IPdfResult {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  size: number;
  generatedAt: Date;
}

/**
 * Interface pour le rendu HTML
 */
export interface IHtmlRenderOptions {
  html: string;
  css?: string;
  viewport?: {
    width: number;
    height: number;
  };
  timeout?: number;
}

/**
 * Interface pour le service PDF
 */
export interface IPdfService {
  generateFromHtml(html: string, options?: IPdfGenerationOptions): Promise<Buffer>;
  generateFromUrl(url: string, options?: IPdfGenerationOptions): Promise<Buffer>;
  renderHtml(options: IHtmlRenderOptions): Promise<Buffer>;
}
