import { Injectable } from '@nestjs/common';
import axios from 'axios';
import * as cheerio from 'cheerio';

@Injectable()
export class YelpService {
  async searchProspects(location: string, term: string) {
    const url = `https://www.yelp.ca/search?find_desc=${encodeURIComponent(term)}&find_loc=${encodeURIComponent(location)}`;
    console.log(`Sourcing from Yelp: ${url}...`);
    
    try {
      const { data } = await axios.get(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' }
      });
      const $ = cheerio.load(data);
      const prospects: any[] = [];

      $('div.businessName__09f24__EYS0W').each((_, el) => {
        const name = $(el).text();
        const link = 'https://www.yelp.ca' + $(el).find('a').attr('href');
        prospects.push({ name, link, source: 'YELP' });
      });

      return prospects;
    } catch (error) {
      console.error('Yelp Sourcing Error:', error.message);
      return [];
    }
  }
}
