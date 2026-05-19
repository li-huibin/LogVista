import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { api } from '../api'

function useMenuName() {
  const location = useLocation()
  const [menuName, setMenuName] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMenuName = async () => {
      setLoading(true)
      try {
        const menus = await api.menus.getUserMenus(1)
        const currentPath = location.pathname
        const menu = menus.find(m => m.path === currentPath)
        if (menu) {
          setMenuName(menu.name)
        }
      } catch (error) {
        console.error('Failed to fetch menu name:', error)
      }
      setLoading(false)
    }

    fetchMenuName()
  }, [location.pathname])

  return { menuName, loading }
}

export { useMenuName }
