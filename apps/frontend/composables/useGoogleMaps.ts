import { Loader } from '@googlemaps/js-api-loader'

export function useGoogleMaps() {
  let loader: Loader | null = null

  async function loadMaps(): Promise<typeof google.maps> {
    const config = useRuntimeConfig()
    if (!config.public.googleMapsApiKey) {
      throw new Error('Google Maps API キーが設定されていません')
    }

    if (!loader) {
      loader = new Loader({
        apiKey: config.public.googleMapsApiKey,
        version: 'weekly',
      })
    }

    await loader.importLibrary('maps')
    await loader.importLibrary('marker')
    return google.maps
  }

  async function renderMap(
    container: HTMLElement,
    latitude: number,
    longitude: number,
    title?: string,
  ) {
    const maps = await loadMaps()
    const map = new maps.Map(container, {
      center: { lat: latitude, lng: longitude },
      zoom: 16,
      mapId: 'household-budget-map',
    })

    new maps.marker.AdvancedMarkerElement({
      map,
      position: { lat: latitude, lng: longitude },
      title: title ?? '取引先',
    })

    return map
  }

  return { renderMap, loadMaps }
}
