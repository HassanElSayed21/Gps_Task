'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  MapPin,
  Gauge,
  Mountain,
  Satellite,
  Signal,
  AlertCircle,
} from 'lucide-react'

interface GPSDataPanelProps {
  lat: number
  lng: number
  speed: number
  altitude: number
  satellites: number
  hdop: number
  isLoading?: boolean
  error?: string | null
}

export function GPSDataPanel({
  lat,
  lng,
  speed,
  altitude,
  satellites,
  hdop,
  isLoading = false,
  error = null,
}: GPSDataPanelProps) {
  // Determine signal quality based on HDOP value
  // Lower HDOP is better (< 1 is excellent, 1-2 is good, 2-5 is fair, > 5 is poor)
  const getSignalQuality = () => {
    if (hdop < 1) return { label: 'Excellent', color: 'bg-green-500' }
    if (hdop < 2) return { label: 'Good', color: 'bg-blue-500' }
    if (hdop < 5) return { label: 'Fair', color: 'bg-yellow-500' }
    return { label: 'Poor', color: 'bg-red-500' }
  }

  const signalQuality = getSignalQuality()

  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto">
      {/* Status Card */}
      <Card className="bg-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">GPS Status</CardTitle>
            {isLoading ? (
              <Badge variant="outline" className="animate-pulse">
                Updating...
              </Badge>
            ) : error ? (
              <Badge variant="destructive" className="gap-1">
                <AlertCircle className="w-3 h-3" />
                Error
              </Badge>
            ) : (
              <Badge variant="default" className="bg-green-600">
                Active
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <p className="text-sm text-destructive mb-3">{error}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Last update: {new Date().toLocaleTimeString()}
          </p>
        </CardContent>
      </Card>

      {/* Coordinates Card */}
      <Card className="bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            Coordinates
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div>
            <p className="text-xs text-muted-foreground">Latitude</p>
            <p className="text-lg font-mono font-semibold">
              {lat.toFixed(8)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Longitude</p>
            <p className="text-lg font-mono font-semibold">
              {lng.toFixed(8)}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Speed Card */}
      <Card className="bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Gauge className="w-4 h-4" />
            Speed
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-bold">{speed.toFixed(2)}</p>
            <p className="text-muted-foreground">m/s</p>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {(speed * 3.6).toFixed(2)} km/h
          </p>
        </CardContent>
      </Card>

      {/* Altitude Card */}
      <Card className="bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Mountain className="w-4 h-4" />
            Altitude
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-bold">{altitude.toFixed(2)}</p>
            <p className="text-muted-foreground">m</p>
          </div>
        </CardContent>
      </Card>

      {/* Satellites Card */}
      <Card className="bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Satellite className="w-4 h-4" />
            Satellites
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-bold">{satellites}</p>
            <p className="text-muted-foreground">in view</p>
          </div>
        </CardContent>
      </Card>

      {/* HDOP & Signal Quality Card */}
      <Card className="bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Signal className="w-4 h-4" />
            Signal Quality
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-muted-foreground">HDOP</p>
              <p className="text-sm font-semibold">{hdop.toFixed(2)}</p>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className={`h-2 rounded-full ${signalQuality.color} transition-all`}
                style={{
                  width: `${Math.min((1 / hdop) * 100, 100)}%`,
                }}
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Quality</p>
            <Badge variant="secondary">{signalQuality.label}</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
