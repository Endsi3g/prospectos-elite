import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GooglePlacesService {
  private readonly apiKey: string;

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('GOOGLE_MAPS_API_KEY') || '';
  }

  /**
   * Search for businesses based on a query (e.g., "Dentistes à Montréal")
   */
  async searchPlaces(query: string) {
    if (!this.apiKey) {
      console.warn('GOOGLE_MAPS_API_KEY is missing. Sourcing will fail.');
      return [];
    }

    try {
      const url = `https://maps.googleapis.com/maps/api/place/textsearch/json`;
      const response = await axios.get(url, {
        params: {
          query,
          key: this.apiKey,
          language: 'fr',
        },
      });

      if (response.data.status !== 'OK') {
        throw new Error(`Google Places API error: ${response.data.status}`);
      }

      const results = response.data.results;
      
      // Enrich with more details (specifically the website)
      const enrichedResults = await Promise.all(
        results.slice(0, 10).map(async (place: any) => {
          const details = await this.getPlaceDetails(place.place_id);
          return {
            placeId: place.place_id,
            companyName: place.name,
            address: place.formatted_address,
            rating: place.rating,
            userRatingsTotal: place.user_ratings_total,
            websiteUrl: details?.website || null,
            phoneNumber: details?.formatted_phone_number || null,
            industry: this.extractIndustry(place.types, query),
            location: 'Québec',
          };
        })
      );

      return enrichedResults.filter(r => r.websiteUrl); // Only keep those with websites for scraping
    } catch (error) {
      console.error('Google Places Search Error:', error.message);
      return [];
    }
  }

  private async getPlaceDetails(placeId: string) {
    const url = `https://maps.googleapis.com/maps/api/place/details/json`;
    try {
      const response = await axios.get(url, {
        params: {
          place_id: placeId,
          fields: 'website,formatted_phone_number',
          key: this.apiKey,
        },
      });
      return response.data.result;
    } catch (error) {
      console.error(`Error fetching details for ${placeId}:`, error.message);
      return null;
    }
  }

  private extractIndustry(types: string[], query: string): string {
    // Basic logic to determine industry from types or query
    if (types.includes('dentist')) return 'Dentiste';
    if (types.includes('plumber')) return 'Plomberie';
    if (types.includes('restaurant')) return 'Restauration';
    
    // Fallback to a capitalized word from query if possible
    return query.split(' ')[0];
  }
}
