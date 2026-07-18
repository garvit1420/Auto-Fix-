import { AnimatePresence, motion } from 'framer-motion'
import { useToast } from '../../context/ToastContext'

const TONE_BORDER = {
  info: 'border-link',
  success: 'border-status-done',
  error: 'border-status-cancelled',
}

/** Renders the active toast stack. Mounted once near the app root by AppLayout. */
export default function ToastViewport() {
  const { toasts, dismiss } = useToast()
  return (
    <div className="pointer-events-none fixed top-6 right-6 z-100 flex w-full max-w-sm flex-col gap-3">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -12, x: 24 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            className={`pointer-events-auto rounded-btn border-l-4 bg-white p-4 shadow-card dark:bg-charcoal ${TONE_BORDER[toast.tone] ?? TONE_BORDER.info}`}
            onClick={() => dismiss(toast.id)}
            role="status"
          >
            {toast.title && <p className="text-ink text-sm font-medium dark:text-cream">{toast.title}</p>}
            {toast.message && <p className="text-slate mt-0.5 text-sm">{toast.message}</p>}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
