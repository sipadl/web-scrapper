import { Controller, Get, Query, HttpException, HttpStatus } from '@nestjs/common';
import { ScraperService } from './scraper.service';

@Controller('scraper')
export class ScraperController {
  constructor(private readonly scraperService: ScraperService) {}

  @Get('scrape')
  async scrape(@Query('url') url: string): Promise<any> {
    if (!url) {
      throw new HttpException('URL query parameter is required', HttpStatus.BAD_REQUEST);
    }
    try {
      console.log(url)
      return await this.scraperService.scrape(url);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
