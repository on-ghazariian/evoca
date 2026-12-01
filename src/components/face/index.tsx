import React, { useState, useEffect } from 'react';

const BiometricScanner: React.FC = () => {
  const faces = [
    "https://www.evoca.am/img/temp/biometric/face1.png",
    "https://www.evoca.am/img/temp/biometric/face2.png",
    "https://www.evoca.am/img/temp/biometric/face3.png"
  ];

  const [currentFace, setCurrentFace] = useState(0);

  // Դեմքերի ավտոմատ փոխարինում 3 վայրկյանը մեկ
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFace((prev) => (prev + 1) % faces.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [faces.length]);

  return (
    <div className="flex flex-col md:flex-row items-center justify-between  mx-auto p-6 md:p-12 font-sans min-h-[500px]">
      
      {/* Ձախ հատված՝ Անիմացիոն բլոկ */}
      <div className="relative w-full md:w-1/2 flex items-center justify-center min-h-[420px]">
        
        {/* 1. Կետերով շրջանաձև ֆոն (Dot Matrix pattern) */}
        <div className="absolute w-[360px] h-[360px] rounded-full pointer-events-none flex items-center justify-center opacity-30">
          <div 
            className="w-full h-full rounded-full"
            style={{
              backgroundImage: 'radial-gradient(#8b5cf6 2px, transparent 2px)',
              backgroundSize: '16px 16px',
              maskImage: 'radial-gradient(circle, black 35%, transparent 70%)',
              WebkitMaskImage: 'radial-gradient(circle, black 35%, transparent 70%)'
            }}
          />
        </div>

        {/* 2. Մանուշակագույն կլորացված եռանկյունի (SVG) */}
        <div className="absolute w-[430px] h-[480px] top-[40px]">
          <svg viewBox="0 0 300 270" className="w-full h-full drop-shadow-2xl">
            <defs>
              <linearGradient id="purpleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6300ee" />
                <stop offset="100%" stopColor="#4a00bf" />
              </linearGradient>
            </defs>
            <path
              d="M 25 20 
                 H 275 
                 A 20 20 0 0 1 292 48 
                 L 165 252 
                 A 20 20 0 0 1 135 252 
                 L 8 48 
                 A 20 20 0 0 1 25 20 Z"
              fill="url(#purpleGrad)"
            />
          </svg>
        </div>

        {/* 3. Դեմքերն ու սկանավորման լազերը */}
        <div className="relative w-[500px] h-[465px] z-10 flex items-center justify-center overflow-hidden">
          {faces.map((faceUrl, index) => (
            <img
              key={index}
              src={faceUrl}
              alt={`Biometric Face ${index + 1}`}
              className={`absolute w-full h-full object-contain transition-all duration-1000 ease-in-out ${
                index === currentFace ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
              }`}
            />
          ))}

          {/* 4. Լազերային սկանավորման գիծ */}
          <div className="absolute inset-x-4 h-0.5 bg-gradient-to-r from-transparent via-cyan-300 to-transparent shadow-[0_0_12px_#00f0ff] z-20 animate-scan pointer-events-none" />
        </div>
      </div>

      {/* Աջ հատված՝ Տեքստ, QR կոդ և Կոճակ */}
      <div className="w-full md:w-1/2 flex flex-col justify-center items-start space-y-6 mt-8 md:mt-0 md:pl-8">
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#2c1559] leading-tight">
          Դարձիր Evocabank-ի հաճախորդ <br />
          <span className="text-[#5600e3]">բիոմետրիկ նույնականացմամբ</span>
        </h1>

        <p className="text-gray-600 text-base md:text-lg leading-relaxed ">
          Սկանավորիր QR կոդը, ներբեռնիր EvocaTOUCH հարմարավետ հավելվածը, ստեղծիր քո հաշիվը և ստացիր քարտ։
        </p>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pt-2 w-full">
          {/* QR Code Container */}
          <div className="bg-white p-2 border border-purple-200 rounded-2xl shadow-sm flex items-center justify-center">
            <img
              src="https://www.evoca.am/img/biometric-section-QR-Code.png"
              alt="EvocaTOUCH QR"
              className="w-45 h-45 object-contain rounded-lg"
            />
          </div>

          {/* Action Button */}
          <a
            href="https://www.evoca.am"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#5600e3] hover:bg-[#4300b0] text-white font-semibold px-8 py-3.5 rounded-full shadow-lg hover:shadow-purple-200 transition-all duration-300 transform hover:-translate-y-0.5"
          >
            Իմանալ ավելին
          </a>
        </div>
      </div>

      {/* CSS Անիմացիա լազերի համար */}
      <style>{`
        @keyframes scan {
          0% { top: 15%; opacity: 0.3; }
          50% { top: 80%; opacity: 1; }
          100% { top: 15%; opacity: 0.3; }
        }
        .animate-scan {
          animation: scan 2.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default BiometricScanner;