import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => localStorage.getItem('username'))
  const [token, setToken] = useState(() => localStorage.getItem('token'))

  const login = (username, tok) => {
    setUser(username)
    setToken(tok)
    localStorage.setItem('username', username)
    localStorage.setItem('token', tok)
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('username')
    localStorage.removeItem('token')
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoggedIn: !!user && !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
