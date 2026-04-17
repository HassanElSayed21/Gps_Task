import { useState, useEffect, useRef } from 'react'

export interface GPSData {
  lat: number
  lng: number
  speed: number
  altitude: number
  satellites: number
  hdop: number
}

interface UseGPSPollingOptions {
  apiUrl: string
  interval?: number
  enabled?: boolean
}

export function useGPSPolling({
  apiUrl,
  interval = 1000,
  enabled = true,
}: UseGPSPollingOptions) {
  const [data, setData] = useState<GPSData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const intervalIdRef = useRef<NodeJS.Timeout | null>(null)
  const retryCountRef = useRef(0)
  const MAX_RETRIES = 3

  const fetchGPSData = async () => {
    try {
      setError(null)
      const response = await fetch(apiUrl)

      if (!response.ok) {
        throw new Error(`API responded with status ${response.status}`)
      }

      const json = await response.json()

      // Validate that required fields exist
      if (
        typeof json.lat !== 'number' ||
        typeof json.lng !== 'number' ||
        typeof json.speed !== 'number' ||
        typeof json.altitude !== 'number' ||
        typeof json.satellites !== 'number' ||
        typeof json.hdop !== 'number'
      ) {
        throw new Error('Invalid GPS data format')
      }

      setData(json)
      retryCountRef.current = 0
      setLoading(false)
    } catch (err) {
      retryCountRef.current += 1
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to fetch GPS data'
      setError(errorMessage)

      // Only set loading to false after initial attempt
      if (retryCountRef.current > 0) {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    if (!enabled || !apiUrl) return

    // Fetch immediately on mount
    fetchGPSData()

    // Set up polling interval
    intervalIdRef.current = setInterval(fetchGPSData, interval)

    return () => {
      if (intervalIdRef.current) {
        clearInterval(intervalIdRef.current)
      }
    }
  }, [apiUrl, interval, enabled])

  return {
    data,
    loading,
    error,
    refetch: fetchGPSData,
  }
}
