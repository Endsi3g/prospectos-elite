import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class PdfService {
  private readonly storageDir = path.join(process.cwd(), 'storage', 'audits');

  constructor() {
    if (!fs.existsSync(this.storageDir)) {
      fs.mkdirSync(this.storageDir, { recursive: true });
    }
  }

  async generateAudit(prospect: any): Promise<string> {
    const fileName = `audit_${prospect.id}.pdf`;
    const filePath = path.join(this.storageDir, fileName);
    const doc = new PDFDocument({ margin: 50 });

    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Header
    doc.fontSize(25).text('RAPPORT D\'AUDIT DIGITAL ELITE', { align: 'center' });
    doc.moveDown();
    doc.fontSize(15).text(`Préparé pour : ${prospect.companyName}`, { align: 'center' });
    doc.moveDown(2);

    // Scores Section
    doc.fontSize(18).text('ANALYSE DE PERFORMANCE', { underline: true });
    doc.moveDown();
    doc.fontSize(12).text(`- Score d'Adéquation (Fit): ${prospect.fitScore}/100`);
    doc.fontSize(12).text(`- Maturité Web: ${prospect.webGapScore}/100`);
    doc.fontSize(12).text(`- Visibilité SEO: ${prospect.seoGapScore}/100`);
    doc.moveDown();

    // Analysis
    doc.fontSize(18).text('RECOMMANDATIONS STRATÉGIQUES', { underline: true });
    doc.moveDown();
    const evidence = prospect.scoresEvidence as any;
    if (evidence) {
      doc.fontSize(12).text(`Web: ${evidence.webGap || 'N/A'}`);
      doc.moveDown(0.5);
      doc.fontSize(12).text(`SEO: ${evidence.seoGap || 'N/A'}`);
    }
    doc.moveDown(2);

    // Footer
    doc.fontSize(10).text('Généré automatiquement par ProspectOS AGI', { align: 'center', color: 'grey' });

    doc.end();

    return new Promise((resolve) => {
      stream.on('finish', () => resolve(filePath));
    });
  }
}
