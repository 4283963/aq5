import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Wifi, WifiOff, Gamepad2, Fish, Backpack, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';

interface Room {
  id: string;
  name: string;
  emoji: string;
  players: number;
  maxPlayers: number;
  description: string;
}

const rooms: Room[] = [
  { id: 'jade-lake', name: '翡翠湖', emoji: '🏞️', players: 2, maxPlayers: 4, description: '清澈湖水，鲤鱼成群' },
  { id: 'coral-bay', name: '珊瑚海湾', emoji: '🌊', players: 4, maxPlayers: 4, description: '热带海域，珍稀鱼类' },
  { id: 'misty-swamp', name: '迷雾沼泽', emoji: '🌿', players: 1, maxPlayers: 4, description: '神秘沼泽，传说巨物' },
];

const stars = Array.from({ length: 50 }, (_, i) => ({
  id: i,
  left: Math.random() * 100,
  top: Math.random() * 60,
  size: Math.random() * 3 + 2,
  delay: Math.random() * 3,
}));

export default function Lobby() {
  const [nickname, setNickname] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [visibleElements, setVisibleElements] = useState<number[]>([]);
  const navigate = useNavigate();
  const setStoreNickname = useGameStore((state) => state.setNickname);

  useEffect(() => {
    const timer = setTimeout(() => setIsConnected(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timers = [0, 1, 2, 3, 4, 5].map((index) =>
      setTimeout(() => {
        setVisibleElements((prev) => [...prev, index]);
      }, index * 150)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  const handleJoinRoom = (room: Room) => {
    if (nickname.trim() && room.players < room.maxPlayers) {
      setStoreNickname(nickname.trim());
      localStorage.setItem('playerNickname', nickname.trim());
      navigate(`/game/${room.id}`);
    }
  };

  const starElements = useMemo(
    () =>
      stars.map((star) => (
        <div
          key={star.id}
          className="absolute bg-white rounded-full"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animation: `twinkle 2s ease-in-out ${star.delay}s infinite`,
          }}
        />
      )),
    []
  );

  const getAnimationClass = (index: number) =>
    visibleElements.includes(index)
      ? 'opacity-100 translate-y-0'
      : 'opacity-0 translate-y-5';

  return (
    <div className="min-h-screen w-full relative overflow-hidden" style={{ background: 'linear-gradient(180deg, #0a0a1a 0%, #1a1a3e 40%, #1a3a5c 100%)' }}>
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {starElements}
        <div className="absolute bottom-32 left-0 right-0 h-24 opacity-30" style={{ background: 'linear-gradient(90deg, transparent 0%, #2d5a27 20%, #2d5a27 40%, transparent 40%, transparent 50%, #2d5a27 50%, #2d5a27 70%, transparent 70%)' }} />
        <div className="absolute bottom-0 left-0 right-0 h-32" style={{ background: 'linear-gradient(180deg, transparent 0%, #1a3a5c 30%, #0d1f33 100%)' }}>
          <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 20px, rgba(255,255,255,0.03) 20px, rgba(255,255,255,0.03) 40px)', animation: 'wave 3s ease-in-out infinite' }} />
        </div>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-8">
        <div className={`transition-all duration-500 ease-out mb-2 ${getAnimationClass(0)}`}>
          <h1 className="text-3xl md:text-5xl text-center font-bold tracking-wider" style={{ color: '#f5c842', textShadow: '4px 4px 0 #1a1a2e, -2px -2px 0 #8b6914, 2px -2px 0 #8b6914, -2px 2px 0 #8b6914' }}>
            像素垂钓物语
          </h1>
        </div>

        <div className={`transition-all duration-500 ease-out mb-8 ${getAnimationClass(1)}`}>
          <p className="text-sm md:text-base text-center" style={{ color: '#87ceeb', textShadow: '2px 2px 0 #1a1a2e' }}>
            Pixel Fishing Saga
          </p>
        </div>

        <div className={`transition-all duration-500 ease-out mb-8 w-full max-w-md ${getAnimationClass(2)}`}>
          <div className="pixel-card">
            <label className="block text-xs mb-3" style={{ color: '#f5c842' }}>
              玩家昵称
            </label>
            <input
              type="text"
              className="pixel-input w-full"
              placeholder="输入你的昵称..."
              value={nickname}
              onChange={(e) => setNickname(e.target.value.slice(0, 8))}
              maxLength={8}
            />
            <p className="text-xs mt-2 text-right" style={{ color: nickname.length >= 8 ? '#f5c842' : '#666' }}>
              {nickname.length}/8
            </p>
          </div>
        </div>

        <div className={`transition-all duration-500 ease-out mb-6 ${getAnimationClass(3)}`}>
          <h2 className="text-lg md:text-xl text-center mb-6" style={{ color: '#f5c842', textShadow: '2px 2px 0 #1a1a2e' }}>
            ◆ 选择房间 ◆
          </h2>
        </div>

        <div className={`transition-all duration-500 ease-out w-full max-w-4xl mb-8 ${getAnimationClass(4)}`}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {rooms.map((room) => {
              const isFull = room.players >= room.maxPlayers;
              const canJoin = nickname.trim() && !isFull;

              return (
                <div key={room.id} className="pixel-card flex flex-col" style={{ animation: 'float 3s ease-in-out infinite', animationDelay: `${room.id.length * 0.2}s` }}>
                  <div className="text-5xl text-center mb-4">{room.emoji}</div>
                  <h3 className="text-sm text-center mb-2" style={{ color: '#f5c842' }}>
                    {room.name}
                  </h3>
                  <p className="text-xs text-center mb-4" style={{ color: '#888' }}>
                    {room.description}
                  </p>
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Users size={14} style={{ color: '#87ceeb' }} />
                    <span className="text-xs" style={{ color: isFull ? '#ff6b6b' : '#87ceeb' }}>
                      {room.players}/{room.maxPlayers}
                    </span>
                  </div>
                  <div className="w-full h-2 mb-4" style={{ background: '#1a1a2e', border: '2px solid #8b6914' }}>
                    <div
                      className="h-full transition-all duration-300"
                      style={{ width: `${(room.players / room.maxPlayers) * 100}%`, background: isFull ? '#ff6b6b' : '#f5c842' }}
                    />
                  </div>
                  <button
                    className="pixel-btn w-full mt-auto"
                    onClick={() => handleJoinRoom(room)}
                    disabled={!canJoin}
                  >
                    {isFull ? '房间已满' : !nickname.trim() ? '输入昵称' : '加入房间'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className={`transition-all duration-500 ease-out w-full max-w-2xl ${getAnimationClass(5)}`}>
          <div className="pixel-card">
            <h3 className="text-xs text-center mb-4" style={{ color: '#f5c842' }}>
              ◆ 操作说明 ◆
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-1">
                  <div className="flex flex-col gap-1">
                    <div className="flex gap-1">
                      <div className="w-6 h-6 flex items-center justify-center" style={{ background: '#8b6914', border: '2px solid #f5c842' }}>
                        <ArrowUp size={12} />
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <div className="w-6 h-6 flex items-center justify-center" style={{ background: '#8b6914', border: '2px solid #f5c842' }}>
                        <ArrowLeft size={12} />
                      </div>
                      <div className="w-6 h-6 flex items-center justify-center" style={{ background: '#8b6914', border: '2px solid #f5c842' }}>
                        <ArrowDown size={12} />
                      </div>
                      <div className="w-6 h-6 flex items-center justify-center" style={{ background: '#8b6914', border: '2px solid #f5c842' }}>
                        <ArrowRight size={12} />
                      </div>
                    </div>
                  </div>
                </div>
                <span className="text-xs" style={{ color: '#888' }}>WASD / 方向键</span>
                <span className="text-xs" style={{ color: '#f0f0f0' }}>移动</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 flex items-center justify-center text-lg" style={{ background: '#8b6914', border: '2px solid #f5c842' }}>
                  <Fish size={20} />
                </div>
                <span className="text-xs" style={{ color: '#888' }}>E 键</span>
                <span className="text-xs" style={{ color: '#f0f0f0' }}>钓鱼</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 flex items-center justify-center text-lg" style={{ background: '#8b6914', border: '2px solid #f5c842' }}>
                  <Backpack size={20} />
                </div>
                <span className="text-xs" style={{ color: '#888' }}>B 键</span>
                <span className="text-xs" style={{ color: '#f0f0f0' }}>背包</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-4 right-4 z-20">
        <div className="pixel-card py-2 px-4 flex items-center gap-2">
          {isConnected ? (
            <>
              <Wifi size={14} style={{ color: '#4ade80' }} />
              <span className="text-xs" style={{ color: '#4ade80' }}>已连接</span>
            </>
          ) : (
            <>
              <WifiOff size={14} style={{ color: '#ff6b6b' }} />
              <span className="text-xs" style={{ color: '#ff6b6b' }}>连接中</span>
            </>
          )}
        </div>
      </div>

      <div className="fixed bottom-4 left-4 z-20">
        <div className="pixel-card py-2 px-4 flex items-center gap-2">
          <Gamepad2 size={14} style={{ color: '#f5c842' }} />
          <span className="text-xs" style={{ color: '#888' }}>v1.0.0</span>
        </div>
      </div>
    </div>
  );
}
