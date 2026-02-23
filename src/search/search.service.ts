import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { SearchQueryDto } from './search-query.dto';
import { SearchResponse, SearchResultItem } from './search.types';

@Injectable()
export class SearchService {
  private readonly ttlSeconds = Number(process.env.CACHE_TTL_SECONDS ?? 300);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  async search(query: SearchQueryDto): Promise<SearchResponse> {
    const cacheKey = this.buildCacheKey(query);
    const cached = await this.redisService.get<SearchResultItem[]>(cacheKey);

    if (cached) {
      return {
        source: 'cache',
        count: cached.length,
        data: cached,
      };
    }

    const where = {
      city: {
        equals: query.city,
        mode: 'insensitive' as const,
      },
      capacity: {
        gte: query.capacity,
      },
      availableFrom: {
        lte: new Date(query.checkIn),
      },
      availableTo: {
        gte: new Date(query.checkOut),
      },
      ...(query.maxPrice !== undefined
        ? {
            pricePerNight: {
              lte: query.maxPrice,
            },
          }
        : {}),
    };

    const hotels = await this.prisma.hotel.findMany({
      where: where as any,
      orderBy: [{ rating: 'desc' }, { pricePerNight: 'asc' }],
      take: 100,
      select: {
        id: true,
        name: true,
        city: true,
        capacity: true,
        pricePerNight: true,
        rating: true,
        amenities: true,
        availableFrom: true,
        availableTo: true,
      },
    });

    const data: SearchResultItem[] = hotels.map((hotel: (typeof hotels)[number]) => ({
      ...hotel,
      availableFrom: hotel.availableFrom.toISOString(),
      availableTo: hotel.availableTo.toISOString(),
    }));

    await this.redisService.set(cacheKey, data, this.ttlSeconds);

    return {
      source: 'db',
      count: data.length,
      data,
    };
  }

  private buildCacheKey(query: SearchQueryDto): string {
    const canonical = {
      city: query.city.trim().toLowerCase(),
      checkIn: query.checkIn,
      checkOut: query.checkOut,
      capacity: query.capacity,
      maxPrice: query.maxPrice ?? null,
    };

    const payload = JSON.stringify(canonical);
    const hash = createHash('sha1').update(payload).digest('hex');
    return `search:${hash}`;
  }
}
