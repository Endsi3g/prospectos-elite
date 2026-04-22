import * as fs from 'fs';
import * as path from 'path';

const inputPath = 'c:/Users/upris/Downloads/dataset_crawler-google-places_2026-04-21_19-07-30-427.json';
const outputPath = path.join(__dirname, '../prospects_extracted.json');

async function extractWebsites() {
  const rawData = fs.readFileSync(inputPath, 'utf8');
  const data = JSON.parse(rawData);

  const aggregatorDomains = [
    'facebook.com',
    'mapquest.com',
    'sunlife.ca',
    'pagesjaunes.ca',
    'yellowpages.ca',
    'yelp.ca',
    'tripadvisor.ca',
    'google.com',
    'luminosante.sunlife.ca',
    'guidedessoins.com',
    'dentistela.ca'
  ];

  const prospects = data.map((item: any) => {
    let websiteUrl = null;

    if (item.webResults && item.webResults.length > 0) {
      const firstResult = item.webResults[0].url;
      const isAggregator = aggregatorDomains.some(domain => firstResult.toLowerCase().includes(domain));
      
      if (!isAggregator) {
        websiteUrl = firstResult;
      } else if (item.webResults.length > 1) {
        // Try second result if first is aggregator
        const secondResult = item.webResults[1].url;
        const isSecondAggregator = aggregatorDomains.some(domain => secondResult.toLowerCase().includes(domain));
        if (!isSecondAggregator) {
          websiteUrl = secondResult;
        }
      }
    }

    return {
      companyName: item.title,
      websiteUrl,
      industry: item.categoryName,
      location: item.city,
      phone: item.phone,
      rating: item.totalScore,
      reviewsCount: item.reviewsCount
    };
  });

  const withWebsite = prospects.filter(p => p.websiteUrl);
  const withoutWebsite = prospects.filter(p => !p.websiteUrl);

  fs.writeFileSync(outputPath, JSON.stringify(prospects, null, 2));

  console.log(`Extraction terminée :`);
  console.log(`- Total prospects : ${prospects.length}`);
  console.log(`- Avec site web identifié : ${withWebsite.length}`);
  console.log(`- Sans site web (opportunité "site gratuit") : ${withoutWebsite.length}`);
}

extractWebsites().catch(console.error);
