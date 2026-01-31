import { useState, useEffect } from 'react';

interface UserNamePromptProps {
  onNameSet: (name: string) => void;
}

// Sparkle trail component
function SparkleTrail() {
  const [sparkles, setSparkles] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [nextId, setNextId] = useState(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
      
      const newSparkle = { id: nextId, x: e.clientX, y: e.clientY };
      setSparkles(prev => [...prev, newSparkle]);
      setNextId(prev => prev + 1);

      // Remove sparkle after animation
      setTimeout(() => {
        setSparkles(prev => prev.filter(s => s.id !== newSparkle.id));
      }, 1000);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [nextId]);

  return (
    <>
      {/* Star cursor that's always visible */}
      <div
        style={{
          position: 'fixed',
          left: cursorPos.x,
          top: cursorPos.y,
          pointerEvents: 'none',
          zIndex: 10000,
          transform: 'translate(-50%, -50%)',
          fontSize: '24px',
          filter: 'drop-shadow(0 0 4px rgba(255, 215, 0, 0.8))',
        }}
      >
        ⭐
      </div>
      
      {/* Sparkle trail */}
      {sparkles.map(sparkle => (
        <div
          key={sparkle.id}
          className="sparkle-trail"
          style={{
            position: 'fixed',
            left: sparkle.x,
            top: sparkle.y,
            pointerEvents: 'none',
            zIndex: 9999,
          }}
        >
          ✨
        </div>
      ))}
    </>
  );
}

// Falling element component (roses, wings, butterflies, sparkles)
function FallingElement({ 
  delay, 
  duration, 
  leftPosition, 
  emoji 
}: { 
  delay: number; 
  duration: number; 
  leftPosition: number; 
  emoji: string;
}) {
  return (
    <div
      className="absolute text-2xl opacity-60 pointer-events-none"
      style={{
        left: `${leftPosition}%`,
        top: '-50px',
        animation: `fall ${duration}s linear ${delay}s infinite`,
      }}
    >
      {emoji}
    </div>
  );
}

export function UserNamePrompt({ onNameSet }: UserNamePromptProps) {
  const [name, setName] = useState('');
  const [isOpen, setIsOpen] = useState(true);
  const [isEntering, setIsEntering] = useState(false);

  useEffect(() => {
    // Check if user already has a name stored
    const storedName = localStorage.getItem('temple-user-name');
    if (storedName) {
      onNameSet(storedName);
      setIsOpen(false);
    }
  }, []); // Empty dependency array to run only once

  const handleSubmit = () => {
    const trimmedName = name.trim();
    if (trimmedName) {
      // Trigger rose petal rain animation
      setIsEntering(true);
      
      // Save and transition after 3 seconds
      setTimeout(() => {
        localStorage.setItem('temple-user-name', trimmedName);
        onNameSet(trimmedName);
        setIsOpen(false);
      }, 3000);
    }
  };

  if (!isOpen) return null;

  // Generate random falling elements - mix of roses, wings, butterflies, and sparkles
  const fallingElements = Array.from({ length: 30 }, (_, i) => {
    const emojis = ['🌹', '🪽', '🦋', '✨', '🌹', '🪽']; // More roses and wings
    return {
      id: i,
      delay: Math.random() * 10,
      duration: 8 + Math.random() * 8, // 8-16 seconds
      leftPosition: Math.random() * 100,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
    };
  });

  return (
    <>
      <style>{`
        @keyframes fall {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 0.7;
          }
          100% {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }
        
        @keyframes spin {
          0% {
            transform: rotate(0deg) scale(1);
          }
          50% {
            transform: rotate(180deg) scale(1.1);
          }
          100% {
            transform: rotate(360deg) scale(1);
          }
        }
        
        @keyframes glow {
          0%, 100% {
            text-shadow: 0 0 10px rgba(230, 184, 77, 0.5), 0 0 20px rgba(230, 184, 77, 0.3);
          }
          50% {
            text-shadow: 0 0 20px rgba(230, 184, 77, 0.8), 0 0 40px rgba(230, 184, 77, 0.5);
          }
        }
        
        @keyframes mysticalPulse {
          0%, 100% {
            transform: scale(1);
            opacity: 0.7;
            filter: drop-shadow(0 0 8px rgba(230, 184, 77, 0.6));
          }
          50% {
            transform: scale(1.15);
            opacity: 1;
            filter: drop-shadow(0 0 20px rgba(230, 184, 77, 0.9));
          }
        }
        
        @keyframes sparkleTrail {
          0% {
            transform: scale(0) rotate(0deg);
            opacity: 1;
          }
          50% {
            transform: scale(1.2) rotate(180deg);
            opacity: 0.8;
          }
          100% {
            transform: scale(0) rotate(360deg);
            opacity: 0;
          }
        }
        
        @keyframes petalRain {
          0% {
            transform: translate(var(--start-x), -100px) rotate(0deg);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 0.9;
          }
          100% {
            transform: translate(var(--end-x), 120vh) rotate(720deg);
            opacity: 0;
          }
        }
        
        @keyframes screenFade {
          0% {
            opacity: 0;
          }
          100% {
            opacity: 1;
          }
        }
        
        .sparkle-trail {
          animation: sparkleTrail 1s ease-out forwards;
          font-size: 16px;
        }
        
        .spinning-rose {
          animation: spin 6s ease-in-out infinite;
          display: inline-block;
        }
        
        .glowing-rose {
          animation: glow 3s ease-in-out infinite;
        }
        
        .mystical-corner {
          animation: mysticalPulse 4s ease-in-out infinite;
        }
        
        .petal-rain {
          animation: petalRain 3s ease-in-out forwards;
          font-size: 24px;
        }
        
        .screen-fade {
          animation: screenFade 1s ease-in-out forwards;
        }
      `}</style>
      
      <SparkleTrail />
      
      <div 
        className="fixed inset-0 z-50 flex flex-col items-center justify-center px-4 overflow-hidden" 
        style={{ 
          background: 'linear-gradient(135deg, #8B4049 0%, #A86F5D 50%, #C4897B 100%)',
          cursor: 'none'
        }}
      >
        {/* Falling elements - roses, wings, butterflies, sparkles */}
        {fallingElements.map(element => (
          <FallingElement
            key={element.id}
            delay={element.delay}
            duration={element.duration}
            leftPosition={element.leftPosition}
            emoji={element.emoji}
          />
        ))}
        
        {/* Corner decorative elements */}
        <div className="absolute top-10 left-10 text-6xl opacity-20 animate-pulse">🌹</div>
        <div className="absolute top-20 right-20 text-5xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }}>🕯️</div>
        <div className="absolute bottom-20 left-20 text-5xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}>✨</div>
        <div className="absolute bottom-10 right-10 text-6xl opacity-20 animate-pulse" style={{ animationDelay: '0.5s' }}>🌹</div>
        
        {/* Mystical corner elements - meditating priestesses and crystal balls */}
        <div className="absolute bottom-8 left-8 text-5xl mystical-corner" style={{ animationDelay: '0s' }}>
          🧘🏼‍♀️
        </div>
        <div className="absolute bottom-8 right-8 text-5xl mystical-corner" style={{ animationDelay: '2s' }}>
          🔮
        </div>
        <div className="absolute top-8 left-1/4 text-4xl mystical-corner" style={{ animationDelay: '1s' }}>
          🌙
        </div>
        <div className="absolute top-8 right-1/4 text-4xl mystical-corner" style={{ animationDelay: '3s' }}>
          🌙
        </div>
        
        {/* Main login card */}
        <div 
          className="rounded-3xl shadow-2xl p-12 max-w-lg w-full relative z-10 transform transition-all" 
          style={{ 
            backgroundColor: '#FDFBF7', 
            border: '4px solid #E6B84D',
            boxShadow: '0 20px 60px rgba(139, 64, 73, 0.4)'
          }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div className="text-5xl mb-4 spinning-rose glowing-rose">🌹</div>
            <h1 className="text-4xl font-bold mb-3" style={{ color: '#8B4049' }}>
              Welcome to the Temple
            </h1>
            <div className="text-2xl mb-4" style={{ color: '#C4897B' }}>🕯️ ✨ 🕯️</div>
            <p className="text-lg leading-relaxed" style={{ color: '#B8735E' }}>
              Enter your sacred name to access<br />
              the abundance flow tracking system
            </p>
          </div>

          {/* Divider */}
          <div className="w-24 h-0.5 mx-auto mb-8" style={{ backgroundColor: '#E6B84D' }}></div>

          {/* Form */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold mb-3 text-center" style={{ color: '#8B4049' }}>
                Choose Your Sacred Identity
              </label>
              <select
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-5 py-4 rounded-xl border-3 text-lg font-medium transition-all focus:ring-4 focus:outline-none"
                style={{
                  backgroundColor: '#FFF9F0',
                  borderColor: '#E6B84D',
                  borderWidth: '3px',
                  color: '#5A3D1A',
                  boxShadow: '0 4px 12px rgba(230, 184, 77, 0.2)',
                  cursor: 'pointer'
                }}
              >
                <option value="">Choose your identity...</option>
                <option value="Wyatt">Wyatt 👑</option>
                <option value="Bliss">Bliss ✨</option>
                <option value="Josy">Josy 🌙</option>
              </select>
            </div>
          
            <button
              onClick={handleSubmit}
              disabled={!name.trim()}
              className="w-full py-4 rounded-xl font-bold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
              style={{
                backgroundColor: '#8B4049',
                color: '#FDFBF7',
                boxShadow: '0 6px 20px rgba(139, 64, 73, 0.4)',
                cursor: 'pointer'
              }}
            >
              Enter the Temple ✨
            </button>
          </div>

          {/* Footer text */}
          <div className="mt-8 text-center text-sm" style={{ color: '#C4897B' }}>
            <p className="opacity-75">
              🌹 Temple of Abundance Bookkeeping 🌹
            </p>
          </div>
        </div>

        {/* Bottom tagline */}
        <p className="mt-8 text-center text-sm" style={{ color: '#FDFBF7', opacity: 0.8 }}>
          Ceremonial tracking for sacred business flows
        </p>
        
        {/* ROSE PETAL RAIN TRANSITION - Only after clicking Enter the Temple */}
        {isEntering && (
          <div 
            className="fixed inset-0 screen-fade pointer-events-none"
            style={{
              zIndex: 100,
              backgroundColor: 'transparent'
            }}
          >
            {/* LOADS AND LOADS of rose petals raining down - COVERING THE WHOLE SCREEN! */}
            {Array.from({ length: 250 }, (_, i) => {
              const startX = Math.random() * 100;
              const endX = startX + (Math.random() - 0.5) * 40;
              const delay = Math.random() * 1;
              const size = 20 + Math.random() * 16; // 20-36px sizes
              
              return (
                <div
                  key={`petal-${i}`}
                  className="absolute petal-rain"
                  style={{ 
                    left: `${startX}%`,
                    // @ts-ignore
                    '--start-x': '0px',
                    '--end-x': `${endX - startX}vw`,
                    animationDelay: `${delay}s`,
                    fontSize: `${size}px`,
                    filter: 'blur(0.5px) drop-shadow(0 2px 4px rgba(139, 64, 73, 0.3))'
                  }}
                >
                  🌹
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}