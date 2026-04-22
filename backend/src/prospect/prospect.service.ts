import { Injectable } from '@nestjs/common';
import { ScraperService } from '../scraper/scraper.service';
import { AiService } from '../ai/ai.service';
import { PrismaService } from '../prisma/prisma.service';
import { GooglePlacesService } from '../google/google-places.service';
import { PdfService } from '../ecosystem/pdf.service';
import { ActivityLogService } from '../ecosystem/ecosystem.services';
import { GmailService } from '../email/gmail.service';

@Injectable()
export class ProspectService {
  constructor(
    private readonly scraper: ScraperService,
    private readonly ai: AiService,
    private readonly prisma: PrismaService,
    private readonly googlePlaces: GooglePlacesService,
    private readonly pdfService: PdfService,
    private readonly activityLog: ActivityLogService,
    private readonly gmail: GmailService,
  ) {}

  async findAll() {
    return this.prisma.prospect.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async sourceFromGoogle(query: string) {
    this.activityLog.log('SOURCING_START', `Recherche de prospects: ${query}`, 'INFO');
    const results = await this.googlePlaces.searchPlaces(query);

    const prospects: any[] = [];
    for (const res of results) {
      const existing = await this.prisma.prospect.findFirst({
        where: { websiteUrl: res.websiteUrl },
      });

      if (!existing) {
        const prospect = await this.prisma.prospect.create({
          data: {
            companyName: res.companyName,
            websiteUrl: res.websiteUrl,
            location: res.location,
            industry: res.industry,
            phones: [res.phoneNumber],
            status: 'PENDING',
          },
        });
        prospects.push(prospect);
      }
    }
    this.activityLog.log('SOURCING_DONE', `${prospects.length} nouveaux prospects détectés`, 'SUCCESS');
    return prospects;
  }

  async processProspect(id: string) {
    const prospect = await this.prisma.prospect.findUnique({ where: { id } });
    if (!prospect || !prospect.websiteUrl) return { error: 'Prospect not found' };

    await this.prisma.prospect.update({
      where: { id },
      data: { status: 'SCRAPING' },
    });

    this.activityLog.log('SCRAPE_START', `Extraction des données de ${prospect.companyName}`, 'INFO');
    const scrapedData = await this.scraper.scrapeWebsite(prospect.websiteUrl);
    if (!scrapedData) {
      await this.prisma.prospect.update({ where: { id }, data: { status: 'FAILED' } });
      return { error: 'Failed to scrape' };
    }

    await this.prisma.prospect.update({
      where: { id },
      data: {
        status: 'ANALYZING',
        emails: scrapedData.emails,
        socialLinks: scrapedData.socialLinks,
        description: scrapedData.description,
        decisionMakerName: scrapedData.decisionMaker?.name || null,
        decisionMakerTitle: scrapedData.decisionMaker?.title || null,
      },
    });

    let linkedinUrl: string | null = null;
    if (scrapedData.decisionMaker?.name) {
      this.activityLog.log('LINKEDIN_SEARCH', `Recherche profil pour ${scrapedData.decisionMaker.name}...`, 'INFO');
      linkedinUrl = await this.scraper.searchLinkedInProfile(scrapedData.decisionMaker.name, scrapedData.companyName);
      if (linkedinUrl) {
        this.activityLog.log('LINKEDIN_FOUND', `Profil trouvé: ${linkedinUrl}`, 'SUCCESS');
      }
    }

    this.activityLog.log('AI_START', `Analyse stratégique par Ollama...`, 'INFO');
    const analysis = await this.ai.analyzeProspect(scrapedData);
    if (!analysis) {
      await this.prisma.prospect.update({ where: { id }, data: { status: 'FAILED' } });
      return;
    }

    const emailDraft = await this.ai.generateEmail(analysis, scrapedData);
    const mirroringBrief = await this.ai.generateMirroringBrief(analysis, scrapedData);

    const updatedProspect = await this.prisma.prospect.update({
      where: { id },
      data: {
        status: 'READY',
        fitScore: analysis.fitScore,
        urgencyScore: analysis.urgencyScore,
        webGapScore: analysis.webGapScore,
        seoGapScore: analysis.seoGapScore,
        scoresEvidence: analysis.scoresEvidence,
        authorityStatement: analysis.authorityStatement,
        frontEndOffer: analysis.frontEndOffer,
        primaryAngle: analysis.primaryAngle,
        curiosityTrigger: analysis.curiosityTrigger,
        objectionHandling: analysis.objectionHandling,
        riskFlags: analysis.riskFlags,
        linkedinUrl: linkedinUrl || analysis.linkedinUrl || null,
        emailDraft: typeof emailDraft === 'string' ? emailDraft : JSON.stringify(emailDraft),
        mirroringBrief: mirroringBrief,
      },
    });

    this.activityLog.log('AI_COMPLETE', `Analyse complète pour ${updatedProspect.companyName} (Fit: ${updatedProspect.fitScore})`, 'SUCCESS');

    if (updatedProspect.fitScore && updatedProspect.fitScore >= 85) {
      this.activityLog.log('PDF_GEN', `Génération de l'audit PDF pour ${updatedProspect.companyName}`, 'INFO');
      await this.pdfService.generateAudit(updatedProspect);
    }
  }

  async deleteProspect(id: string) {
    const prospect = await this.prisma.prospect.findUnique({ where: { id } });
    if (!prospect) return { error: 'Prospect not found' };
    await this.prisma.prospect.delete({ where: { id } });
    this.activityLog.log('PROSPECT_DELETED', `Prospect supprimé: ${prospect.companyName}`, 'INFO');
    return { success: true };
  }

  async sendEmail(id: string) {
    const prospect = await this.prisma.prospect.findUnique({ where: { id } });
    if (!prospect) return { error: 'Prospect not found' };
    if (!prospect.emailDraft) return { error: 'No email draft available' };

    const to = prospect.directEmail || (prospect.emails as string[])?.[0];
    if (!to) return { error: 'No email address found for this prospect' };

    const result = await this.gmail.sendEmail(
      to,
      `Opportunité pour ${prospect.companyName}`,
      prospect.emailDraft,
    );

    if (result.success) {
      await this.prisma.prospect.update({
        where: { id },
        data: { status: 'SENT', sequenceStep: 1 },
      });
      this.activityLog.log('EMAIL_SENT', `Email envoyé à ${prospect.companyName} (${to})`, 'SUCCESS');
    }

    return result;
  }
}
