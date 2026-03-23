
import React, { useState, useEffect } from 'react';
import { ShoppingBag, Shirt, Footprints, Watch, Briefcase } from 'lucide-react';

interface SplashScreenProps {
  duration?: number;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ duration = 2 }) => {
  const [iconIndex, setIconIndex] = useState(0);
  const icons = [
    <Shirt className="w-12 h-12" />,
    <Footprints className="w-12 h-12" />,
    <Briefcase className="w-12 h-12" />,
    <Watch className="w-12 h-12" />,
    <ShoppingBag className="w-12 h-12" />
  ];

  useEffect(() => {
    // Determine how fast to cycle based on total duration
    // We want to reach the last icon (ShoppingBag) before the splash ends
    const cycleTime = (duration * 1000) / (icons.length + 1);
    
    const interval = setInterval(() => {
      setIconIndex((prev) => (prev < icons.length - 1 ? prev + 1 : prev));
    }, cycleTime);

    return () => clearInterval(interval);
  }, [duration, icons.length]);

  return (
    <div className="fixed inset-0 bg-sage flex flex-col items-center justify-center z-[9999] overflow-hidden">
      {/* Dynamic Background Light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-white/10 rounded-full blur-[120px] animate-pulse"></div>
      
      <div className="relative flex flex-col items-center space-y-10">
        {/* Morphing Icon Container */}
        <div className="w-28 h-28 bg-white rounded-[2.5rem] flex items-center justify-center shadow-[0_20px_50px_rgba(0,0,0,0.2)] relative overflow-hidden">
          {icons.map((icon, idx) => (
            <div
              key={idx}
              className={`absolute transition-all duration-500 transform ${
                iconIndex === idx 
                  ? 'opacity-100 scale-100 rotate-0' 
                  : 'opacity-0 scale-50 rotate-12 pointer-events-none'
              } text-sage`}
            >
              {icon}
            </div>
          ))}
        </div>
        
        {/* Text Presentation */}
        <div className="text-center space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-300">
          <h1 className="text-6xl font-display font-black text-white tracking-tighter drop-shadow-sm">
            ReWear
          </h1>
          <p className="text-white/50 text-[11px] font-black uppercase tracking-[0.5em] pl-2">
            Sustainable Style
          </p>
        </div>
      </div>

      {/* Floating Particles for extra depth */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        {[...Array(6)].map((_, i) => (
          <div 
            key={i}
            className="absolute rounded-full bg-white animate-float"
            style={{
              width: Math.random() * 6 + 2 + 'px',
              height: Math.random() * 6 + 2 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
              animationDuration: Math.random() * 3 + 2 + 's',
              animationDelay: Math.random() * 2 + 's'
            }}
          ></div>
        ))}
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); }
          50% { transform: translateY(-40px) translateX(20px); }
        }
        .animate-float {
          animation: float linear infinite;
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;
