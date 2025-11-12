import { Injectable } from '@nestjs/common';
import axios from 'axios';
import * as cheerio from 'cheerio';

type ContentRow =
  | { type: 'description'; data: string }
  | { type: 'h2'; data: string }
  | { type: 'paragraph'; data: string }
  | { type: 'image'; data: { src: string; alt: string } };

interface PostItem {
  title: string;
  link: string;
  summary: string;
  image: string;
  details: ContentRow[];
}

@Injectable()
export class ScraperService {

  private async scrapeDetailPage(url: string): Promise<ContentRow[]> {
    try {
      const { data } = await axios.get(url);
      const $ = cheerio.load(data);
      const content: ContentRow[] = [];

      const description = $('meta[name="description"]').attr('content')?.trim();
      if (description) {
        content.push({ type: 'description', data: description });
      }

      const contentScope = $('article, .post-content, .entry-content, main').first();
      const scope = contentScope.length ? contentScope : $('body');

      // Combine all paragraphs into one
      const paragraphs = scope.find('p').map((_, el) => $(el).text().trim()).get().join('\n\n');
      if (paragraphs) {
        content.push({ type: 'paragraph', data: paragraphs });
      }

      // Process other tags individually
      scope.find('h2, img').each((_, element) => {
        const el = $(element);
        const tagName = el.prop('tagName')?.toLowerCase();
        const text = el.text().trim();

        switch (tagName) {
          case 'h2':
            if (text) content.push({ type: 'h2', data: text });
            break;
          case 'img':
            const src = el.attr('src');
            if (src) {
              content.push({ type: 'image', data: { src, alt: el.attr('alt') || '' } });
            }
            break;
        }
      });

      return content;
    } catch (error) {
      console.error(`Failed to scrape detail page: ${url}`, error);
      return [];
    }
  }

  async scrape(url: string): Promise<PostItem[]> {
    try {
      const { data } = await axios.get(url);
      const $ = cheerio.load(data);
      const baseUrl = new URL(url).origin;

      const postPromises: Promise<PostItem>[] = [];

      $('.post-item').each((_, element) => {
        const post = $(element);
        
        const titleElement = post.find('h1, h2, h3, h4').first();
        const title = titleElement.text().trim();
        
        let link = titleElement.find('a').attr('href') || post.find('a').first().attr('href') || '';
        if (link && !link.startsWith('http')) {
            link = new URL(link, baseUrl).href;
        }

        const summary = post.find('p').first().text().trim();

        let image = post.find('img').attr('src') || '';
        if (image && !image.startsWith('http')) {
            image = new URL(image, baseUrl).href;
        }

        if (title && link) {
            const postPromise = this.scrapeDetailPage(link).then(details => ({
              title,
              link,
              summary,
              image,
              details,
            }));
            postPromises.push(postPromise);
        }
      });

      return Promise.all(postPromises);
    } catch (error) {
      console.error('Scraping failed for url:', url, error);
      throw new Error(`Scraping failed for url: ${url}`);
    }
  }
}
