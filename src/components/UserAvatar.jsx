import React from 'react'
import { mockUsers } from '../data/mockUsers'

const AVATAR_PALETTE = [
  'bg-blue-500',
  'bg-green-500',
  'bg-purple-500',
  'bg-red-500',
  'bg-yellow-500',
  'bg-pink-500',
]

const SIZE_CLASS = {
  sm: { avatar: 'w-6 h-6', text: 'text-xs' },
  md: { avatar: 'w-8 h-8', text: 'text-sm' },
  lg: { avatar: 'w-12 h-12', text: 'text-base' },
}

function getAvatarColor(userId) {
  if (!userId) return AVATAR_PALETTE[0]
  const index = userId.charCodeAt(0) % AVATAR_PALETTE.length
  return AVATAR_PALETTE[index]
}

function getInitials(name) {
  if (!name) return '?'
  const normalized = name.trim().replace(/\s+/g, ' ')
  return normalized.slice(0, 2).toUpperCase()
}

export default function UserAvatar({
  userId,
  size = 'md',
  showName = false,
  showEmail = false,
}) {
  const user = mockUsers.find((u) => u.id === userId) || null
  const sizeClass = SIZE_CLASS[size] || SIZE_CLASS.md
  const initials = user ? getInitials(user.name) : '?'
  const avatarColor = getAvatarColor(userId)

  return (
    <div className="inline-flex items-center gap-2">
      <div
        className={`rounded-full flex items-center justify-center text-white font-semibold ${sizeClass.avatar} ${sizeClass.text} ${avatarColor}`}
        title={user ? user.name : 'Unknown user'}
      >
        {initials}
      </div>
      {showName && (
        <div className="leading-tight min-w-0">
          <p className={`text-white font-medium truncate ${sizeClass.text}`}>
            {user?.name || 'Unknown user'}
          </p>
          {showEmail && (
            <p className="text-gray-400 text-xs truncate">
              {user?.email || '—'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
