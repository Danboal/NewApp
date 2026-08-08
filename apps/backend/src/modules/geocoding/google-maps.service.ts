import { Injectable } from '@nestjs/common'
import type { GeocodingResult } from '../geocoding/google-maps.service'

@Injectable()
export class GoogleMapsService {
  async geocode(query: string): Promise<GeocodingResult | null> {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY
    if (!apiKey) {
      return null
    }

    const url = new URL('https://maps.googleapis.com/maps/api/geocode/json')
    url.searchParams.set('address', query)
    url.searchParams.set('key', apiKey)
    url.searchParams.set('language', 'ja')
    url.searchParams.set('region', 'jp')

    const response = await fetch(url.toString())
    if (!response.ok) {
      return null
    }

    const data = await response.json() as {
      status: string
      results: Array<{ geometry: { location: { lat: number, lng: number } } }>
    }

    if (data.status !== 'OK' || data.results.length === 0) {
      return null
    }

    const location = data.results[0].geometry.location
    return { latitude: location.lat, longitude: location.lng }
  }
}

export interface GeocodingResult {
  latitude: number
  longitude: number
}
