import { BrowserRouter } from 'react-router'
import { AppRouter } from './router'
import { AuthProvider } from './auth/AuthProvider'

export const CalendarApp = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </BrowserRouter>
  )
}
