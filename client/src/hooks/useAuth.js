import { useContext } from 'react'
import { AuthContext } from '../context/authContext.js'

/**
 * Access the authentication context. Throws when used outside <AuthProvider>
 * so mistakes surface immediately instead of returning a silent undefined.
 */
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}
