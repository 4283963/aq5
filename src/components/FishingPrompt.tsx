import { Fish } from 'lucide-react'

export default function FishingPrompt() {
  return (
    <div
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-20 px-6 py-3"
      style={{
        background: 'rgba(26, 26, 46, 0.9)',
        border: '3px solid var(--color-highlight)',
        boxShadow: '4px 4px 0 rgba(0, 0, 0, 0.5)',
        animation: 'blink 1.2s ease-in-out infinite',
      }}
    >
      <div className="flex items-center gap-2">
        <Fish size={16} style={{ color: '#f5c842' }} />
        <span className="text-xs" style={{ color: '#f5c842' }}>
          按 E 键钓鱼
        </span>
      </div>
      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; transform: translateX(-50%) translateY(0); }
          50% { opacity: 0.6; transform: translateX(-50%) translateY(-4px); }
        }
      `}</style>
    </div>
  )
}
