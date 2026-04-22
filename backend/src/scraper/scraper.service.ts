import { Injectable } from '@nestjs/common';
import { chromium } from 'playwright';

@Injectable()
export class ScraperService {
  async scrapeWebsite(url: string) {
    let browser;
    try {
      browser = await chromium.launch({ headless: true });
      const context = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
      });
      const page = await context.newPage();
      
      // Navigate with a generous timeout
      await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

      // Extract basic info
      const title = await page.title();
      const description = await page.$eval('meta[name="description"]', el => (el as HTMLMetaElement).content).catch(() => '');
      
      // Extract content - focus on main text
      const content = await page.evaluate(() => {
        const body = document.querySelector('body');
        if (!body) return '';
        // Remove scripts, styles and nav to get clean content
        const elementsToRemove = body.querySelectorAll('script, style, nav, footer, header');
        elementsToRemove.forEach(el => el.remove());
        return body.innerText.substring(0, 8000);
      });

      // Extract social links
      const socialLinks = await page.evaluate(() => {
        const platforms = ['facebook', 'linkedin', 'instagram', 'twitter', 'youtube', 'tiktok'];
        const links = Array.from(document.querySelectorAll('a[href]'))
          .map(a => (a as HTMLAnchorElement).href)
          .filter(href => platforms.some(p => href.toLowerCase().includes(p)));
        return [...new Set(links)];
      });

      // Extract emails and phones via regex on the text
      const fullText = await page.evaluate(() => document.body.innerText);
      const emails = this.extractEmails(fullText);
      const phones = this.extractPhones(fullText);

      // Extract Potential Decision Maker
      const decisionMaker = await page.evaluate(() => {
        const text = document.body.innerText;
        // Search for patterns like "Propriétaire : Marc Parent" or "CEO : Jean-Sébastien"
        const patterns = [
          /Propriétaire\s*:\s*([A-Z][a-zà-ÿ]+\s[A-Z][a-zà-ÿ]+)/i,
          /Fondat(eur|rice)\s*:\s*([A-Z][a-zà-ÿ]+\s[A-Z][a-zà-ÿ]+)/i,
          /Directeur\s*général\s*:\s*([A-Z][a-zà-ÿ]+\s[A-Z][a-zà-ÿ]+)/i,
          /Owner\s*:\s*([A-Z][a-zà-ÿ]+\s[A-Z][a-zà-ÿ]+)/i,
        ];
        
        for (const pattern of patterns) {
          const match = text.match(pattern);
          if (match) return { name: match[1], title: match[0].split(':')[0].trim() };
        }
        return null;
      });

      await browser.close();

      return {
        companyName: title,
        description,
        socialLinks,
        emails,
        phones,
        content,
        decisionMaker,
      };
    } catch (error) {
      console.error(`Playwright Error scraping ${url}:`, error.message);
      if (browser) await browser.close();
      return null;
    }
  }

  async searchLinkedInProfile(name: string, company: string): Promise<string | null> {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    const query = `site:linkedin.com/in "${name}" "${company}"`;
    
    try {
      await page.goto(`https://www.google.com/search?q=${encodeURIComponent(query)}`);
      // Extract the first link that starts with linkedin.com/in/
      const link = await page.evaluate(() => {
        const anchors = Array.from(document.querySelectorAll('a'));
        const linkedinLink = anchors.find(a => a.href.includes('linkedin.com/in/'))?.href;
        return linkedinLink || null;
      });
      await browser.close();
      return link;
    } catch (error) {
      console.error(`LinkedIn Search Error for ${name}:`, error.message);
      await browser.close();
      return null;
    }
  }

  private extractEmails(text: string): string[] {
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const matches = text.match(emailRegex);
    return matches ? [...new Set(matches)] : [];
  }

  private extractPhones(text: string): string[] {
    const phoneRegex = /(\+?\d{1,4}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
    const matches = text.match(phoneRegex);
    return matches ? [...new Set(matches)] : [];
  }
}
