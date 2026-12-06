import { useCallback, useEffect, useState } from 'react'
import { useRefreshTick } from './refresh'

// Loads data when the component mounts (or when deps change).
// Returns { data, loading, error, reload }.
export function useApi(loader, deps = []) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [tick, setTick] = useState(0)
  const refreshTick = useRefreshTick()

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    loader()
      .then((result) => {
        if (cancelled) return
        setData(result)
        setError('')
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Something went wrong.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick, refreshTick])

  const reload = useCallback(() => setTick((value) => value + 1), [])

  return { data, loading, error, reload }
}
