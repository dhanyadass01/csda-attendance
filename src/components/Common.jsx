import { AlertTriangle, CheckCircle2, Info, Search, X, XCircle } from 'lucide-react'

export function SearchInput({ value, onChange, placeholder = 'Search students...' }) {
  return (
    <label className="search-input">
      <Search size={18} aria-hidden="true" />
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </label>
  )
}

export function StatusBadge({ percentage }) {
  const eligible = Number(percentage) >= 75
  return <span className={`badge ${eligible ? 'badge-success' : 'badge-danger'}`}>{Number(percentage).toFixed(2)}%</span>
}

export function EmptyState({ icon: Icon = Info, title, description }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icon size={24} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}

export function Modal({ open, title, onClose, children, size = 'normal' }) {
  if (!open) return null
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={`modal modal-${size}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header">
          <h2 id="modal-title">{title}</h2>
          <button className="icon-button" onClick={onClose} aria-label="Close modal"><X size={20} /></button>
        </div>
        {children}
      </section>
    </div>
  )
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', danger = false, onConfirm, onCancel }) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <div className="confirm-content">
        <span className={`confirm-icon ${danger ? 'danger' : ''}`}><AlertTriangle size={26} /></span>
        <p>{message}</p>
      </div>
      <div className="modal-actions">
        <button className="button button-secondary" onClick={onCancel}>Cancel</button>
        <button className={`button ${danger ? 'button-danger' : 'button-primary'}`} onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </Modal>
  )
}

export function Toasts({ toasts }) {
  const icons = { success: CheckCircle2, error: XCircle, info: Info }
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = icons[toast.type] || Info
        return <div className={`toast toast-${toast.type}`} key={toast.id}><Icon size={19} /><span>{toast.message}</span></div>
      })}
    </div>
  )
}

export function LoadingScreen() {
  return <div className="loading-screen"><div className="spinner" /><p>Loading attendance system...</p></div>
}
