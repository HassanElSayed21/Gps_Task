'use client'

import { useState, useEffect } from 'react'
import { GPSMap } from '@/components/gps-map'
import { GPSDataPanel } from '@/components/gps-data-panel'
import { useGPSPolling } from '@/hooks/use-gps-polling'

const DEFAULT_LAT = 37.7749
const DEFAULT_LNG = -122.4194

export default function Dashboard() {
  const [apiUrl, setApiUrl] = useState<string>('')
  const [showConfig, setShowConfig] = useState(false)
  const [tempApiUrl, setTempApiUrl] = useState(
    typeof window !== 'undefined'
      ? localStorage.getItem('gps-api-url') || ''
      : ''
  )

  useEffect(() => {
    const savedUrl = localStorage.getItem('gps-api-url')
    if (savedUrl) {
      setApiUrl(savedUrl)
      setTempApiUrl(savedUrl)
    } else {
      setShowConfig(true)
    }
  }, [])

  const { data, loading, error } = useGPSPolling({
    apiUrl,
    interval: 1000,
    enabled: !!apiUrl,
  })

  const handleSaveConfig = () => {
    if (tempApiUrl.trim()) {
      localStorage.setItem('gps-api-url', tempApiUrl)
      setApiUrl(tempApiUrl)
      setShowConfig(false)
    }
  }

  const lat = data?.lat || DEFAULT_LAT
  const lng = data?.lng || DEFAULT_LNG
  const speed = data?.speed || 0
  const altitude = data?.altitude || 0
  const satellites = data?.satellites || 0
  const hdop = data?.hdop || 0

  return (
    <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
      {/* Header */}
      <header className="border-b border-border bg-card px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">GPS Tracking Dashboard</h1>
            <p className="text-sm text-muted-foreground">
              Real-time location and telemetry data
            </p>
          </div>
          <button
            onClick={() => setShowConfig(!showConfig)}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
          >
            {showConfig ? 'Close' : 'Configure'}
          </button>
        </div>
      </header>

      {/* Configuration Panel */}
      {showConfig && (
        <div className="border-b border-border bg-muted/50 px-6 py-4">
          <div className="max-w-2xl">
            <label className="block text-sm font-medium mb-2">
              Python API Endpoint
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                placeholder="e.g., http://localhost:5000/api/location"
                value={tempApiUrl}
                onChange={(e) => setTempApiUrl(e.target.value)}
                className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                onClick={handleSaveConfig}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
              >
                Save
              </button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Enter the full URL to your Python GPS API endpoint. The endpoint should return JSON with: lat, lng, speed, altitude, satellites, hdop
            </p>
            {error && (
              <p className="text-xs text-destructive mt-2">{error}</p>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Map Section */}
        <div className="flex-1 overflow-hidden">
          {apiUrl ? (
            <GPSMap lat={lat} lng={lng} />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-muted">
              <div className="text-center">
                <p className="text-muted-foreground mb-2">
                  No API endpoint configured
                </p>
                <p className="text-sm text-muted-foreground mb-4">
                  Click &quot;Configure&quot; to set your Python API URL
                </p>
                <button
                  onClick={() => setShowConfig(true)}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
                >
                  Configure Now
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Data Panel Section */}
        <div className="w-80 border-l border-border bg-card overflow-y-auto">
          <div className="p-4">
            <GPSDataPanel
              lat={lat}
              lng={lng}
              speed={speed}
              altitude={altitude}
              satellites={satellites}
              hdop={hdop}
              isLoading={loading && !data}
              error={error}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
