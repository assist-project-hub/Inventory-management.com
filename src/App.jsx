import { useEffect } from 'react'
import { AppRoutes } from './routes/AppRoutes'
import { localStorageDB } from './services/localStorageDB'

export function App() {
  useEffect(() => {
    localStorageDB.init()
  }, [])

  return <AppRoutes />
}
