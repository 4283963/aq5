import { useEffect } from 'react'
import { useGameStore } from '../store/useGameStore'
import InventoryPanel from './InventoryPanel'
import CodexPanel from './CodexPanel'

export default function GamePanels() {
  const { activePanel, setActivePanel } = useGameStore()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activePanel !== 'none') {
        setActivePanel('none')
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activePanel, setActivePanel])

  useEffect(() => {
    if (activePanel !== 'none') {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [activePanel])

  if (activePanel === 'none') return null

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{
        background: 'rgba(0, 0, 0, 0.7)',
        animation: 'fadeIn 0.2s ease-out',
      }}
      onClick={() => setActivePanel('none')}
    >
      <div
        style={{
          animation: 'slideUp 0.3s ease-out',
          width: '100%',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {activePanel === 'inventory' && <InventoryPanel />}
        {activePanel === 'codex' && <CodexPanel />}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}
