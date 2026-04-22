import { Injectable } from '@nestjs/common';
import { ScraperService } from '../scraper/scraper.service';

@Injectable()
export class CompanyKnowledgeService {
  private knowledge: string = '';

  constructor(private readonly scraperService: ScraperService) {}

  async learnFromWebsite(url: string) {
    console.log(`AGI: Learning everything about your company from ${url}...`);
    const data = await this.scraperService.scrapeWebsite(url);
    if (data) {
      this.knowledge = `
        NOM DE L'ENTREPRISE: ${data.companyName}
        DESCRIPTION: ${data.description}
        CONTENU DÉTAILLÉ: ${data.content}
      `;
      return true;
    }
    return false;
  }

  getKnowledge() {
    return this.knowledge || "Nous sommes une agence de croissance digitale d'élite spécialisée dans l'automatisation et le SEO local.";
  }
}
