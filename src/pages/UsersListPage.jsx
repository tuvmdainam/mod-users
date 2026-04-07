import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { eventBus } from 'shell/eventBus'
import { mockUsers } from '../data/mockUsers'

const ROLE_STYLES = {
  admin:     { bg: 'bg-rose-900/40',   text: 'text-rose-300',   border: 'border-rose-700/50'  },
  developer: { bg: 'bg-blue-900/40',   text: 'text-blue-300',   border: 'border-blue-700/50'  },
  viewer:    { bg: 'bg-gray-800/60',   text: 'text-gray-400',   border: 'border-gray-600/50'  },
}

const STATUS_STYLES = {
  active:   { dot: 'bg-emerald-400', text: 'text-emerald-400', label: 'Active'   },
  inactive: { dot: 'bg-gray-500',    text: 'text-gray-500',    label: 'Inactive' },
}

function Avatar({ name }) {
  const initials = name
    ? name.split(' ').slice(-2).map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'
  return (
    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
      {initials}
    </div>
  )
}

function RoleBadge({ role }) {
  const style = ROLE_STYLES[role] || ROLE_STYLES.viewer
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style.bg} ${style.text} ${style.border}`}>
      {role}
    </span>
  )
}

function StatusDot({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.inactive
  return (
    <span className={`flex items-center gap-1.5 text-xs ${style.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  )
}

function Toast({ message, onDismiss }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 3000)
    return () => clearTimeout(t)
  }, [onDismiss])

  return (
    <div className="fixed bottom-6 right-6 z-50 bg-gray-800 border border-gray-600 text-white text-sm rounded-xl px-5 py-3 shadow-2xl flex items-center gap-3 animate-pulse">
      <span className="text-blue-400">→</span>
      {message}
    </div>
  )
}

export default function UsersListPage({ users, setUsers }) {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    // Dùng mock data — sau này replace bằng api.get('/users')
    const timer = setTimeout(() => {
      setUsers(mockUsers)
      setLoading(false)
    }, 300)
    return () => clearTimeout(timer)
  }, [setUsers])

  const filteredUsers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return users
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q),
    )
  }, [users, searchQuery])

  const handleViewOrders = (user) => {
    // Bước 1: emit event để mod-orders filter theo user
    eventBus.emit('user:selected', {
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
    })
    // Bước 2: emit event để shell navigate sang mod-orders
    eventBus.emit('shell:navigate', { path: '/orders' })
    // Bước 3: hiện toast
    setToast(`Đang chuyển đến đơn hàng của ${user.name}...`)
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-white">Danh sách Users</h1>
          <p className="text-gray-400 text-sm mt-0.5">{users.length} người dùng trong hệ thống</p>
        </div>
        <div className="relative">
          <input
            type="text"
            className="bg-gray-900 border border-gray-700 text-white placeholder-gray-500 pl-10 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:border-blue-500 w-64"
            placeholder="Tìm kiếm theo tên, email, role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <svg
            className="absolute left-3 top-2.5 w-4 h-4 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-16 text-center text-gray-500 text-sm">Đang tải dữ liệu...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-16 text-center text-gray-500 text-sm">Không tìm thấy user nào</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs text-gray-500 font-semibold px-5 py-3.5 uppercase tracking-wider">
                  User
                </th>
                <th className="text-left text-xs text-gray-500 font-semibold px-4 py-3.5 uppercase tracking-wider">
                  Role
                </th>
                <th className="text-left text-xs text-gray-500 font-semibold px-4 py-3.5 uppercase tracking-wider">
                  Đơn hàng
                </th>
                <th className="text-left text-xs text-gray-500 font-semibold px-4 py-3.5 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="text-right text-xs text-gray-500 font-semibold px-5 py-3.5 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user, idx) => (
                <tr
                  key={user.id}
                  className={`border-b border-gray-800/60 hover:bg-gray-800/30 transition-colors ${idx === filteredUsers.length - 1 ? 'border-b-0' : ''}`}
                >
                  {/* Avatar + Name + Email */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={user.name} />
                      <div>
                        <div className="text-white text-sm font-semibold">{user.name}</div>
                        <div className="text-gray-400 text-xs mt-0.5">{user.email}</div>
                      </div>
                    </div>
                  </td>

                  {/* Role */}
                  <td className="px-4 py-4">
                    <RoleBadge role={user.role} />
                  </td>

                  {/* Orders count */}
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 bg-indigo-900/30 border border-indigo-700/40 text-indigo-300 text-xs font-semibold px-2.5 py-1 rounded-full">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3z" />
                      </svg>
                      {user.ordersCount} đơn
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-4">
                    <StatusDot status={user.status} />
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        className="text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                        onClick={() => navigate(`profile/${user.id}`)}
                      >
                        Xem profile
                      </button>
                      <button
                        type="button"
                        className="text-xs px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
                        onClick={() => handleViewOrders(user)}
                      >
                        Xem đơn hàng
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Toast */}
      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
    </div>
  )
}
