import React, { createContext, useContext, useMemo, useRef, useState } from 'react'

const ToastCtx = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(1)

  const push = (msg, variant = 'info') => {
    const id = idRef.current++
    setToasts((t) => [...t, { id, msg, variant }])
    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id))
    }, 3200)
  }

  const api = useMemo(
    () => ({
      push,
      success: (m) => push(m, 'success'),
      error: (m) => push(m, 'error'),
      info: (m) => push(m, 'info'),
    }),
    []
  )

  return (
    <ToastCtx.Provider value={api}>
      {children}
      <Toaster toasts={toasts} />
    </ToastCtx.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

export function Toaster({ toasts }) {
  return (
    <div className="pointer-events-none fixed top-4 right-4 z-50 space-y-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto rounded-xl border px-3 py-2 text-sm shadow-md bg-white min-w-[200px] ${
            t.variant === 'success'
              ? 'border-green-200 text-green-800'
              : t.variant === 'error'
              ? 'border-red-200 text-red-800'
              : 'border-gray-200 text-gray-800'
          }`}
        >
          {t.msg}
        </div>
      ))}
    </div>
  )}

