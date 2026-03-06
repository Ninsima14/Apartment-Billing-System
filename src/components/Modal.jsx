import { createPortal } from 'react-dom'

export default function Modal({ title, onClose, children }) {
  return createPortal(
    <div
      className="modal-overlay"
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.4)',
        backdropFilter: 'blur(4px)',
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        overflowY: 'auto'
      }}
    >
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'white',
          borderRadius: '16px',
          padding: '32px',
          width: '480px',
          maxWidth: '90vw',
          boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
          animation: 'fadeUp 0.25s ease both',
          maxHeight: '90vh',
          overflowY: 'auto',
          position: 'relative',
          zIndex: 2001
        }}
      >
        {title && <h3 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: '20px',
          color: '#0A2F1F',
          marginBottom: '24px'
        }}>{title}</h3>}
        {children}
      </div>
    </div>,
    document.body
  )
}
