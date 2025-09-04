import React from 'react'

export default function Toast({ message }){
  if(!message) return null
  return (
    <div className="fixed left-1/2 -translate-x-1/2 top-6 z-50">
      <div className="glass-card px-4 py-2 rounded-xl border-white/20 shadow-glass">
        {message}
      </div>
    </div>
  )
}
