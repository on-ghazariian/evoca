import React from 'react';

// Քարտերի տվյալների ինտերֆեյսը
interface CardData {
  tag: string;
  title: string;
  description: string;
}

// Քարտերի տվյալները՝ ըստ Evocabank-ի նկարների
const cards: CardData[] = [
  {
    tag: 'Թվային քարտեր',
    title: 'Evoca Digital քարտ',
    description: 'Evoca Digital քարտն արդեն հասանելի է EvocaTOUCH համակարգում։ Ակտիվացրու այն հիմա և ընտրիր քո սիրելի դիզայնը։'
  },
  {
    tag: 'Նվեր քարտեր',
    title: 'Evoca Gift Card',
    description: 'Գնիր Evoca Gift Card, և լավագույն նվերը կլինի քոնը։ Քարտը հարմար է բոլոր առիթների համար։'
  },
  {
    tag: 'Նոր հավելված',
    title: 'EvocaTOUCH 2',
    description: 'EvocaTOUCH-ը պարզապես բանկային հավելված չէ, վստահ ենք՝ այն քեզ համար դառնալու է ապրելակերպ։'
  },
  {
    tag: 'Օնլայն վճարումներ',
    title: 'Արագ online վճարումներ',
    description: 'Կատարիր քո ընթացիկ վճարումները Evocabank-ի online տերմինալի միջոցով՝ պարզ և արագ։ Այն հասանելի է 24/7։'
  }
];

const EvocaBestSection: React.FC = () => {
  return (
    <div className="w-full   flex justify-center items-center font-sans">
      
      {/* Հիմնական մանուշակագույն բլոկը */}
      <section className="relative w-full max-w-[1920px] bg-[#5600e3] 
        rounded-tl-[100px] sm:rounded-tl-[150px] lg:rounded-tl-[200px] xl:rounded-tl-[250px]
        rounded-br-[60px] sm:rounded-br-[100px] lg:rounded-br-[140px] xl:rounded-br-[180px]
        px-5 sm:px-10 lg:px-16 xl:px-24
        py-10 sm:py-14 lg:py-20 xl:py-24
        overflow-hidden shadow-2xl transition-all duration-300"
      >
        
        {/* ==================== 1. ՖՈՆԱՅԻՆ ԿԵՏԵՐ ՈՒ 3D ՖԻԳՈՒՐՆԵՐ ==================== */}
        
        {/* Ձախ կողմի կետավոր շրջան (Արձանի հետևում) */}
        <div className="absolute top-[10%] left-[-2%] w-[280px] h-[280px] sm:w-[380px] sm:h-[380px] lg:w-[480px] lg:h-[480px] pointer-events-none opacity-25 z-0">
          <div
            className="w-full h-full rounded-full"
            style={{
              backgroundImage: 'radial-gradient(#ffffff 2.5px, transparent 2.5px)',
              backgroundSize: '18px 18px',
              maskImage: 'radial-gradient(circle, black 50%, transparent 75%)',
              WebkitMaskImage: 'radial-gradient(circle, black 50%, transparent 75%)'
            }}
          />
        </div>

        {/* Աջ կողմի կետավոր շրջան */}
        <div className="absolute bottom-[5%] right-[-2%] w-[300px] h-[300px] sm:w-[420px] sm:h-[420px] pointer-events-none opacity-20 z-0">
          <div
            className="w-full h-full rounded-full"
            style={{
              backgroundImage: 'radial-gradient(#ffffff 2px, transparent 2px)',
              backgroundSize: '20px 20px',
              maskImage: 'radial-gradient(circle, black 40%, transparent 70%)',
              WebkitMaskImage: 'radial-gradient(circle, black 40%, transparent 70%)'
            }}
          />
        </div>

        {/* Ձախ վարդագույն 3D Եռանկյունի */}
        <div className="absolute top-[28%] left-[8%] sm:left-[10%] w-8 h-8 sm:w-12 sm:h-12 lg:w-14 lg:h-14 animate-float-slow pointer-events-none z-10">
          <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-lg">
            <polygon points="50,10 90,90 10,90" fill="#e056fd" />
          </svg>
        </div>

        {/* Ձախ վարդագույն Զիգզագ */}
        <div className="absolute bottom-[32%] left-[6%] sm:left-[8%] w-10 sm:w-14 h-6 text-[#ff2a8d] animate-float-mid pointer-events-none z-10">
          <svg viewBox="0 0 50 25" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
            <path d="M3 20 L16 6 L28 18 L44 4" />
          </svg>
        </div>

        {/* Ձախ դեղին փոքրիկ գունդ */}
        <div className="absolute bottom-[18%] left-[5%] sm:left-[7%] w-4 h-4 sm:w-6 sm:h-6 rounded-full bg-[#ffd000] shadow-[0_0_12px_#ffd000] animate-pulse pointer-events-none z-10" />

        {/* Աջ վերևի դեղին 3D Եռանկյունի/Կոն */}
        <div className="absolute top-[12%] right-[8%] sm:right-[12%] w-8 h-8 sm:w-12 sm:h-12 animate-float-fast pointer-events-none z-10">
          <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-md">
            <polygon points="50,15 88,85 12,85" fill="#ffd000" />
          </svg>
        </div>

        {/* Աջ վերևի սպիտակ/վարդագույն պտտվող ֆիգուր */}
        <div className="absolute top-[6%] right-[18%] sm:right-[22%] w-6 h-6 sm:w-9 sm:h-9 animate-spin-slow pointer-events-none z-10 opacity-80">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <polygon points="50,10 90,90 10,90" fill="#ffffff" />
          </svg>
        </div>

        {/* Աջ ներքևի վարդագույն 3D Օղակ (Torus) */}
        <div className="absolute bottom-[6%] right-[5%] sm:right-[8%] w-14 h-14 sm:w-20 sm:h-20 lg:w-24 lg:h-24 animate-float-slow pointer-events-none z-10">
          <div className="w-full h-full rounded-full border-[6px] sm:border-[8px] border-[#ff2a8d] shadow-2xl transform rotate-45 opacity-90" />
        </div>

        {/* ==================== 2. ԱՐՁԱՆԸ (STATUE) ==================== */}
        {/* Լայն էկրաններում (lg) կանգնած է ձախից, փոքր էկրաններում՝ ֆոնում է (opacity/z-index) */}
        <div className="absolute left-0 bottom-0 pointer-events-none 
          z-10 lg:z-10 
          opacity-20 sm:opacity-30 lg:opacity-100 
          w-[60%] sm:w-[45%] lg:w-[38%] xl:w-[34%]
          flex items-end justify-start"
        >
          <img
            src="https://smuzi-studio.ru/images/2022/11/13/statue-11.png"
            alt="Evocabank Statue"
            className="w-full h-auto object-contain object-left-bottom 
              -ml-4 sm:-ml-8 lg:-ml-12 
              max-h-[500px] sm:max-h-[600px] lg:max-h-[720px] xl:max-h-[820px] transform -scale-x-100"
          />
        </div>

        {/* ==================== 3. ԲՈՎԱՆԴԱԿՈՒԹՅՈՒՆ (ՎԵՐՆԱԳԻՐ ԵՎ ՔԱՐՏԵՐ) ==================== */}
        <div className="relative z-20 flex flex-col items-center lg:items-end">
          
          <div className="w-full lg:w-[68%] xl:w-[66%] flex flex-col gap-6 sm:gap-8 lg:gap-10">
            
            {/* Վերնագիրը */}
            <div className="text-center lg:text-left">
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white tracking-wide drop-shadow-md">
                Լավագույնը Evocabank-ից
              </h2>
            </div>

            {/* 4 Քարտերի ցանցը (Grid 2x2) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 cursor-pointer gap-4 sm:gap-6 lg:gap-8 w-full">
              {cards.map((card, index) => (
                <div
                  key={index}
                  className="bg-white/95 backdrop-blur-md rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-7 xl:p-8 
                    shadow-xl hover:shadow-2xl transition-all duration-300 
                    transform hover:-translate-y-1.5 border border-white/40 flex flex-col justify-between"
                >
                  <div>
                    {/* Թեգ (Badge) */}
                    <span className="inline-block bg-[#f3ecfe] text-[#5600e3] text-xs sm:text-sm font-semibold px-3 py-1 rounded-full mb-3 sm:mb-4">
                      {card.tag}
                    </span>
                    
                    {/* Վերնագիր */}
                    <h3 className="text-base sm:text-lg lg:text-xl xl:text-2xl font-bold text-[#1f004d] mb-2 sm:mb-3">
                      {card.title}
                    </h3>
                    
                    {/* Նկարագրություն */}
                    <p className="text-gray-600 text-xs sm:text-sm lg:text-base leading-relaxed font-normal">
                      {card.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

          </div>

        </div>

        {/* ==================== CSS ԱՆԻՄԱՑԻԱՆԵՐ ==================== */}
        <style>{`
          @keyframes floatSlow {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-16px) rotate(8deg); }
          }
          @keyframes floatMid {
            0%, 100% { transform: translateY(0px) translateX(0px); }
            50% { transform: translateY(12px) translateX(8px); }
          }
          @keyframes floatFast {
            0%, 100% { transform: translateY(0px) scale(1); }
            50% { transform: translateY(-12px) scale(1.08); }
          }
          @keyframes spinSlow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }

          .animate-float-slow { animation: floatSlow 6s ease-in-out infinite; }
          .animate-float-mid { animation: floatMid 4.5s ease-in-out infinite; }
          .animate-float-fast { animation: floatFast 3.5s ease-in-out infinite; }
          .animate-spin-slow { animation: spinSlow 18s linear infinite; }
        `}</style>

      </section>
    </div>
  );
};

export default EvocaBestSection;