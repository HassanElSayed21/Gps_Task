'use client'

import { useCallback, useState } from 'react'
import {
  GoogleMap,
  Marker,
  useLoadScript,
  InfoWindow,
} from '@react-google-maps/api'

interface GPSMapProps {
  lat: number
  lng: number
  zoom?: number
}

const mapContainerStyle = {
  width: '100%',
  height: '100%',
}

export function GPSMap({ lat, lng, zoom = 15 }: GPSMapProps) {
  const [showInfoWindow, setShowInfoWindow] = useState(true)
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  })

  const center = {
    lat,
    lng,
  }

  const handleMarkerClick = useCallback(() => {
    setShowInfoWindow(true)
  }, [])

  if (loadError) {
    return (
      <div className="flex items-center justify-center w-full h-full bg-muted rounded-lg">
        <div className="text-center">
          <p className="text-muted-foreground mb-2">
            Failed to load Google Maps
          </p>
          <p className="text-sm text-muted-foreground">
            Make sure NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is set
          </p>
        </div>
      </div>
    )
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center w-full h-full bg-muted rounded-lg">
        <div className="text-center">
          <p className="text-muted-foreground">Loading map...</p>
        </div>
      </div>
    )
  }

  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={center}
      zoom={zoom}
      options={{
        mapTypeControl: true,
        fullscreenControl: true,
        zoomControl: true,
        streetViewControl: false,
        styles: [
          {
            featureType: 'all',
            elementType: 'labels.text.fill',
            stylers: [
              {
                color: '#ffffff',
              },
            ],
          },
          {
            featureType: 'all',
            elementType: 'labels.text.stroke',
            stylers: [
              {
                color: '#000000',
              },
              {
                lightness: -46,
              },
            ],
          },
        ],
      }}
    >
      <Marker
        position={center}
        onClick={handleMarkerClick}
        title="Current GPS Location"
      />
      {showInfoWindow && (
        <InfoWindow position={center} onCloseClick={() => setShowInfoWindow(false)}>
          <div className="text-sm">
            <p className="font-semibold mb-1">Current Location</p>
            <p className="text-xs text-gray-600">
              Lat: {lat.toFixed(6)}
            </p>
            <p className="text-xs text-gray-600">
              Lng: {lng.toFixed(6)}
            </p>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  )
}
