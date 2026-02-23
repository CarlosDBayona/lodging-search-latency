import { Controller, Get, Query } from '@nestjs/common';
import { SearchQueryDto } from './search-query.dto';
import { SearchService } from './search.service';

@Controller()
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('search')
  async search(@Query() query: SearchQueryDto) {
    return this.searchService.search(query);
  }
}
