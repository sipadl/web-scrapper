"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScraperService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = __importDefault(require("axios"));
const cheerio = __importStar(require("cheerio"));
let ScraperService = class ScraperService {
    async scrapeDetailPage(url) {
        try {
            const { data } = await axios_1.default.get(url);
            const $ = cheerio.load(data);
            const content = [];
            const description = $('meta[name="description"]').attr('content')?.trim();
            if (description) {
                content.push({ type: 'description', data: description });
            }
            const contentScope = $('article, .post-content, .entry-content, main').first();
            const scope = contentScope.length ? contentScope : $('body');
            const paragraphs = scope.find('p').map((_, el) => $(el).text().trim()).get().join('\n\n');
            if (paragraphs) {
                content.push({ type: 'paragraph', data: paragraphs });
            }
            scope.find('h2, img').each((_, element) => {
                const el = $(element);
                const tagName = el.prop('tagName')?.toLowerCase();
                const text = el.text().trim();
                switch (tagName) {
                    case 'h2':
                        if (text)
                            content.push({ type: 'h2', data: text });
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
        }
        catch (error) {
            console.error(`Failed to scrape detail page: ${url}`, error);
            return [];
        }
    }
    async scrape(url) {
        try {
            const { data } = await axios_1.default.get(url);
            const $ = cheerio.load(data);
            const baseUrl = new URL(url).origin;
            const postPromises = [];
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
        }
        catch (error) {
            console.error('Scraping failed for url:', url, error);
            throw new Error(`Scraping failed for url: ${url}`);
        }
    }
};
exports.ScraperService = ScraperService;
exports.ScraperService = ScraperService = __decorate([
    (0, common_1.Injectable)()
], ScraperService);
//# sourceMappingURL=scraper.service.js.map