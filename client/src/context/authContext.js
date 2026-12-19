import { createContext } from 'react'

/**
 * Authentication context object.
 *
 * Defined in a plain module (not the component file) so the AuthProvider file
 * only exports React components - required by the react-refresh lint rule.
 */
export const AuthContext = createContext(null)
