import React from 'react'
import { mockUsers } from '../data/mockUsers'
import UserAvatar from './UserAvatar'

export default function UserBadge({ userId, clickable = false, onClick }) {
  const user = mockUsers.find((u) => u.id === userId) || null

  const handleClick = () => {
    if (!clickable || !user) return
    if (typeof onClick === 'function') onClick(user)
  }

  return (
    <button
      type="button"
      className={`inline-flex items-center gap-2 rounded-lg px-1.5 py-1 transition-colors ${
        clickable
          ? 'hover:bg-gray-800/70 cursor-pointer'
          : 'cursor-default'
      }`}
      onClick={handleClick}
      disabled={!clickable}
    >
      <UserAvatar userId={userId} size="sm" />
      <span className="text-sm text-white">
        {user?.name || `User ${userId}`}
      </span>
    </button>
  )
}
