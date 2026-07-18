import { useEffect, useState } from 'react'

/**
 * Wraps the browser Geolocation API. Falls back gracefully when permission is
 * denied or unsupported — callers should offer manual location entry in that case.
 */
export default function useGeolocation({ watch = false } = {}) {
  const [position, setPosition] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setError(new Error('Geolocation is not supported by this browser'))
      setLoading(false)
      return
    }

    const onSuccess = (pos) => {
      setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy })
      setError(null)
      setLoading(false)
    }
    const onError = (err) => {
      setError(err)
      setLoading(false)
    }
    const options = { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }

    if (watch) {
      const id = navigator.geolocation.watchPosition(onSuccess, onError, options)
      return () => navigator.geolocation.clearWatch(id)
    }
    navigator.geolocation.getCurrentPosition(onSuccess, onError, options)
    return undefined
  }, [watch])

  return { position, error, loading }
}
