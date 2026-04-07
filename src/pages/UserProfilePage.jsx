import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { eventBus } from 'shell/eventBus'
import { mockUsers } from '../data/mockUsers'

// Mock orders data — sau này replace bằng api.get('/orders?userId=xxx')
const MOCK_ORDERS = {
  u1: [
    { id: 'o1', title: 'Đơn hàng #1001', amount: 1200000, status: 'completed', date: '2024-05-10' },
    { id: 'o2', title: 'Đơn hàng #1008', amount: 850000,  status: 'pending',   date: '2024-05-18' },
    { id: 'o3', title: 'Đơn hàng #1015', amount: 2100000, status: 'completed', date: '2024-05-22' },
  ],
  u2: [
    { id: 'o4', title: 'Đơn hàng #2003', amount: 500000,  status: 'completed', date: '2024-05-05' },
    { id: 'o5', title: 'Đơn hàng #2011', amount: 750000,  status: 'cancelled', date: '2024-05-14' },
  ],
  u4: [
    { id: 'o6', title: 'Đơn hàng #4001', amount: 3200000, status: 'completed', date: '2024-05-01' },
    { id: 'o7', title: 'Đơn hàng #4006', amount: 600000,  status: 'completed', date: '2024-05-08' },
    { id: 'o8', title: 'Đơn hàng #4012', amount: 1500000, status: 'pending',   date: '2024-05-20' },
  ],
  u5: [
    { id: 'o9',  title: 'Đơn hàng #5001', amount: 4500000, status: 'completed', date: '2024-04-28' },
    { id: 'o10', title: 'Đơn hàng #5004', amount: 800000,  status: 'completed', date: '2024-05-02' },
    { id: 'o11', title: 'Đơn hàng #5009', amount: 1200000, status: 'pending',   date: '2024-05-15' },
  ],
}

const ORDER_STATUS_STYLES = {
  completed: { bg: 'bg-emerald-900/40', text: 'text-emerald-300', border: 'border-emerald-700/40', label: 'Hoàn thành' },
  pending:   { bg: 'bg-amber-900/40',   text: 'text-amber-300',   border: 'border-amber-700/40',   label: 'Chờ xử lý'  },
  cancelled: { bg: 'bg-red-900/40',     text: 'text-red-300',     border: 'border-red-700/40',     label: 'Đã hủy'     },
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export default function UserProfilePage({ users }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(true)

  // Lấy user từ prop hoặc fallback về mockUsers
  const user = (users?.length ? users : mockUsers).find((u) => u.id === id)

  useEffect(() => {
    // Dùng mock data — sau này replace bằng api.get(`/orders?userId=${id}`)
    const timer = setTimeout(() => {
      setOrders((MOCK_ORDERS[id] || []).slice(0, 3))
      setLoadingOrders(false)
    }, 300)
    return () => clearTimeout(timer)
  }, [id])

  const handleViewAllOrders = () => {
    if (!user) return
    eventBus.emit('user:selected', {
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
    })
    eventBus.emit('shell:navigate', { path: '/orders' })
  }

  if (!user) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <button
          type="button"
          className="text-gray-400 hover:text-white text-sm flex items-center gap-1.5 mb-6 transition-colors"
          onClick={() => navigate(-1)}
        >
          ← Quay lại
        </button>
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 text-center">
          <p className="text-gray-500">Không tìm thấy user với ID: <code className="text-gray-400">{id}</code></p>
        </div>
      </div>
    )
  }

  const initials = user.name.split(' ').slice(-2).map((n) => n[0]).join('').toUpperCase()

  return (
    <div className="p-6 max-w-3xl mx-auto">
      {/* Back button */}
      <button
        type="button"
        className="text-gray-400 hover:text-white text-sm flex items-center gap-1.5 mb-6 transition-colors"
        onClick={() => navigate(-1)}
      >
        ← Danh sách users
      </button>

      {/* Profile card */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-5 shadow-xl">
        <div className="flex items-start gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-white text-xl font-bold mb-0.5">{user.name}</h2>
            <p className="text-gray-400 text-sm mb-3">{user.email}</p>
            <div className="flex items-center gap-3 flex-wrap">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                user.role === 'admin'
                  ? 'bg-rose-900/40 text-rose-300 border-rose-700/50'
                  : user.role === 'developer'
                    ? 'bg-blue-900/40 text-blue-300 border-blue-700/50'
                    : 'bg-gray-800/60 text-gray-400 border-gray-600/50'
              }`}>
                {user.role}
              </span>
              <span className={`flex items-center gap-1.5 text-xs ${user.status === 'active' ? 'text-emerald-400' : 'text-gray-500'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-emerald-400' : 'bg-gray-500'}`} />
                {user.status === 'active' ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-800">
          <div className="text-center">
            <p className="text-2xl font-bold text-white">{user.ordersCount}</p>
            <p className="text-gray-500 text-xs mt-1">Tổng đơn hàng</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white">{user.role}</p>
            <p className="text-gray-500 text-xs mt-1">Role</p>
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-white">
              {user.createdAt ? formatDate(user.createdAt) : '—'}
            </p>
            <p className="text-gray-500 text-xs mt-1">Ngày tạo</p>
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
          <h3 className="text-white font-semibold text-sm">Đơn hàng gần đây</h3>
          <button
            type="button"
            className="text-xs text-blue-400 hover:text-blue-300 font-medium transition-colors"
            onClick={handleViewAllOrders}
          >
            Xem tất cả đơn hàng →
          </button>
        </div>

        {loadingOrders ? (
          <div className="py-10 text-center text-gray-500 text-sm">Đang tải...</div>
        ) : orders.length === 0 ? (
          <div className="py-10 text-center text-gray-500 text-sm">Chưa có đơn hàng nào</div>
        ) : (
          <div className="divide-y divide-gray-800">
            {orders.map((order) => {
              const style = ORDER_STATUS_STYLES[order.status] || ORDER_STATUS_STYLES.pending
              return (
                <div key={order.id} className="flex items-center justify-between px-5 py-3.5">
                  <div>
                    <p className="text-white text-sm font-medium">{order.title}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{formatDate(order.date)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-white text-sm font-semibold">
                      {formatCurrency(order.amount)}
                    </span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${style.bg} ${style.text} ${style.border}`}>
                      {style.label}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
