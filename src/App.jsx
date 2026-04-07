import React, { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { useAuth } from 'shell/useAuth'
import { eventBus } from 'shell/eventBus'
import UsersListPage from './pages/UsersListPage'
import UserProfilePage from './pages/UserProfilePage'

function Forbidden() {
  return (
    <div className="flex items-center justify-center min-h-64 p-8">
      <div className="text-center">
        <p className="text-5xl font-bold text-gray-600 mb-3">403</p>
        <h2 className="text-white text-lg font-semibold mb-1">Không có quyền truy cập</h2>
        <p className="text-gray-400 text-sm">
          Bạn cần quyền <code className="bg-gray-800 px-1.5 py-0.5 rounded text-blue-300">users.view</code> để vào module này.
        </p>
      </div>
    </div>
  )
}

export default function App() {
  const { hasRole } = useAuth()
  const [users, setUsers] = useState([])

  if (!hasRole('users.view') && !hasRole('admin') && !hasRole('developer')) {
    return <Forbidden />
  }

  // Lắng nghe event từ mod-orders: khi tạo đơn mới → cập nhật ordersCount
  useEffect(() => {
    const unsub = eventBus.on('order:created', ({ userId, ordersCount }) => {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, ordersCount } : u)),
      )
    })
    return unsub
  }, [])

  return (
    <div className="min-h-full bg-gray-950 text-white">
      <Routes>
        <Route index element={<UsersListPage users={users} setUsers={setUsers} />} />
        <Route path="profile/:id" element={<UserProfilePage users={users} />} />
      </Routes>
    </div>
  )
}
