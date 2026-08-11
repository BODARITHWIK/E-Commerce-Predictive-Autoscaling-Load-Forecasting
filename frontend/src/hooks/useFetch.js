import { useEffect, useState } from 'react'

export default function useFetch(fetcher, dependencies = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true

    async function load() {
      try {
        setLoading(true)
        const result = await fetcher()
        if (active) {
          setData(result)
          setError(null)
        }
      } catch (fetchError) {
        if (active) {
          setError(fetchError)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    load()
    return () => {
      active = false
    }
  }, dependencies)

  return { data, loading, error }
}
