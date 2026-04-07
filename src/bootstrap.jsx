import React, { useState } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

const isStandalone = process.env.STANDALONE === 'true'
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:4000'

function StandaloneLoginWrapper() {
  const [token, setToken] = useState(() => localStorage.getItem('mfe_token'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${BACKEND_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (data.success && data.data?.access_token) {
        localStorage.setItem('mfe_token', data.data.access_token)
        setToken(data.data.access_token)
      } else {
        setError(data.error || 'Đăng nhập thất bại')
      }
    } catch {
      setError('Không thể kết nối đến backend')
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-8 w-full max-w-sm shadow-2xl">
          <div className="mb-6">
            <p className="text-xs text-blue-400 font-mono mb-1">mod-users — standalone mode</p>
            <h1 className="text-white text-xl font-bold">Đăng nhập</h1>
          </div>

          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-300 text-sm rounded-lg px-4 py-3 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <input
              type="email"
              className="bg-gray-800 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500 text-sm"
              placeholder="admin@local.dev"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              className="bg-gray-800 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500 text-sm"
              placeholder="Mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-2.5 rounded-lg font-semibold text-sm transition-colors"
              disabled={loading}
            >
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>

          <p className="text-gray-600 text-xs mt-5 text-center font-mono">
            {BACKEND_URL}
          </p>
        </div>
      </div>
    )
  }

  return <App />
}

const root = ReactDOM.createRoot(document.getElementById('root'))

if (isStandalone) {
  root.render(<StandaloneLoginWrapper />)
} else {
  root.render(<App />)
}
