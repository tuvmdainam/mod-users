import { useState, useEffect } from 'react'
import { mockUsers } from '../data/mockUsers'

export function useUserInfo(userId) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) {
      setUser(null)
      setLoading(false)
      return undefined
    }

    setLoading(true)
    const timer = setTimeout(() => {
      const found = mockUsers.find((u) => u.id === userId) || null
      setUser(found)
      setLoading(false)
    }, 100)

    return () => clearTimeout(timer)
  }, [userId])

  return { user, loading }
}
