import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { ScraperService } from '../scraper/scraper.service';
import { ProspectService } from '../prospect/prospect.service';
import { ActivityLogService, EnrichmentService } from '../ecosystem/ecosystem.services';

@Processor('scraper')
export class ScraperProcessor extends WorkerHost {
  constructor(
    private readonly scraperService: ScraperService,
    private readonly prospectService: ProspectService,
    private readonly activityLog: ActivityLogService,
    private readonly enrichment: EnrichmentService,
  ) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    const { url, prospectId, companyName } = job.data;
    this.activityLog.log('SCRAPE_START', `Debut du scraping pour ${companyName}`, 'INFO');
    
    let result = await this.scraperService.scrapeWebsite(url);
    
    if (!result) {
      this.activityLog.log('SCRAPE_RETRY', `Scraping direct echoue pour ${companyName}. Tentative d'enrichissement...`, 'WARNING');
      const enriched = await this.enrichment.deepResearch(companyName, url);
      result = { companyName, description: 'Enriched data only', ...enriched } as any;
    }

    this.activityLog.log('SCRAPE_SUCCESS', `Donnees collectees pour ${companyName}`, 'SUCCESS');
    return result;
  }
}
