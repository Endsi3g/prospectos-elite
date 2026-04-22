import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class ImportService {
  constructor(
    @InjectQueue('scraper') private readonly scraperQueue: Queue,
  ) {}

  async importFromApify(jsonData: any[]) {
    const prospects = jsonData.map(item => ({
      companyName: item.companyName || item.title,
      websiteUrl: item.website || item.url,
      location: item.location || item.city,
      industry: item.categoryName,
    }));

    for (const prospect of prospects) {
      if (prospect.websiteUrl) {
        await this.scraperQueue.add('scrape-website', {
          url: prospect.websiteUrl,
          companyName: prospect.companyName,
        });
      }
    }

    return { imported: prospects.length };
  }
}
