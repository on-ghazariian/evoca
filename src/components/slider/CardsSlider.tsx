import React, { useEffect, useRef, useState } from 'react';
import { ref, get } from 'firebase/database';
import { db } from '../../lib/firebase';
import { ChevronUp, ChevronDown } from 'lucide-react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'motion/react';
import type { Variants } from 'motion/react';

interface CardHighlight {
  stat: string;
  label: string;
}

interface CardData {
  id: string;
  title: string;
  category: string;
  description: string;
  highlights: CardHighlight[];
  image: string;
  detailsUrl: string;
  status: string;
}

// Ձախի կողմում մեկ պահին քանի thumbnail ցուցադրել
const VISIBLE_THUMBNAILS = 3;

// Քարտի առավելագույն թեքումը աստիճաններով
const MAX_TILT = 14;

// Spring-ի կարգավորում՝ որքան փոքր է damping-ը, այնքան «ցատկոտող» է շարժումը
const SPRING = { stiffness: 140, damping: 14, mass: 0.4 };

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

const pad = (n: number) => String(n).padStart(2, '0');

// Քարտի փոխվելու animation-ը՝ 3D պտույտ + blur (direction՝ 1 = ներքև, -1 = վերև)
const cardVariants: Variants = {
  enter: (direction: number) => ({
    opacity: 0,
    y: direction * 70,
    rotateX: direction * -25,
    scale: 0.85,
    filter: 'blur(10px)',
  }),
  center: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { type: 'spring', stiffness: 170, damping: 20 },
  },
  exit: (direction: number) => ({
    opacity: 0,
    y: direction * -70,
    rotateX: direction * 25,
    scale: 0.85,
    filter: 'blur(10px)',
    transition: { duration: 0.28 },
  }),
};

// Համարի հաշվիչը սահում է վերև/ներքև
const counterVariants: Variants = {
  enter: (direction: number) => ({ y: `${direction * 100}%`, opacity: 0 }),
  center: { y: '0%', opacity: 1, transition: { type: 'spring', stiffness: 260, damping: 24 } },
  exit: (direction: number) => ({ y: `${direction * -100}%`, opacity: 0, transition: { duration: 0.2 } }),
};

// Աջ մասի տարրերի հերթականությամբ հայտնվելը (stagger)
const infoContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

const infoItem: Variants = {
  hidden: { opacity: 0, y: 16, filter: 'blur(6px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { type: 'spring', stiffness: 220, damping: 22 },
  },
};

// Վերնագրի ամեն բառը «բարձրանում է» իր դիմակի տակից
const wordItem: Variants = {
  hidden: { y: '110%' },
  show: { y: '0%', transition: { type: 'spring', stiffness: 240, damping: 24 } },
};

const CardsSlider: React.FC = () => {
  const [cards, setCards] = useState<CardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [windowStart, setWindowStart] = useState(0);
  // direction-ը որոշում է slide animation-ի ուղղությունը (1 = ներքև, -1 = վերև)
  const [direction, setDirection] = useState(1);
  const [windowDirection, setWindowDirection] = useState(1);

  const reduceMotion = useReducedMotion();

  // Մկնիկի դիրքը քարտի կենտրոնի նկատմամբ (-1 ... 1)
  const tiltRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, SPRING);
  const smoothY = useSpring(mouseY, SPRING);

  // Քարտի այն հատվածը, որտեղ մկնիկն է, հեռանում է դիտողից
  const rotateX = useTransform(smoothY, [-1, 1], [MAX_TILT, -MAX_TILT]);
  const rotateY = useTransform(smoothX, [-1, 1], [-MAX_TILT, MAX_TILT]);

  // Տակի ստվերը շարժվում է և թեթև պտտվում քարտի հետ
  const shadowX = useTransform(smoothX, [-1, 1], [-22, 22]);
  const shadowRotate = useTransform(smoothX, [-1, 1], [-3, 3]);
  const shadowScaleX = useTransform(smoothY, [-1, 0, 1], [0.92, 1, 0.92]);

  // Քարտի հետևի լույսը շարժվում է հակառակ ուղղությամբ (parallax)
  const glowX = useTransform(smoothX, [-1, 1], [28, -28]);
  const glowY = useTransform(smoothY, [-1, 1], [20, -20]);

  // Լույսի շողքը քարտի վրա՝ հայտնվում է այն կողմում, որը մոտենում է դիտողին
  const glareBackground = useTransform([smoothX, smoothY], ([x, y]: number[]) => {
    return `radial-gradient(circle at ${50 - x * 45}% ${50 - y * 45}%, rgba(255,255,255,0.65), rgba(255,255,255,0) 58%)`;
  });
  const glareOpacity = useTransform([smoothX, smoothY], ([x, y]: number[]) => {
    return Math.min(1, Math.hypot(x, y) * 1.4);
  });

  useEffect(() => {
    const fetchCards = async () => {
      try {
        const cardsRef = ref(db, 'cards');
        const snapshot = await get(cardsRef);

        if (snapshot.exists()) {
          const data = snapshot.val();
          const list: CardData[] = Array.isArray(data) ? data.filter((c) => c !== null) : Object.values(data);
          setCards(list);
        } else {
          setCards([]);
        }
      } catch (err) {
        console.error('Failed to fetch cards:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchCards();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion || !tiltRef.current) return;

    const rect = tiltRef.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const dist = Math.hypot(dx, dy);

    // Քարտին մոտ՝ լրիվ ուժով, հեռանալիս աստիճանաբար թուլանում է մինչև 0
    const strength = clamp(1 - (dist - rect.width * 0.5) / (rect.width * 0.8), 0, 1);

    mouseX.set(clamp(dx / (rect.width * 0.6), -1, 1) * strength);
    mouseY.set(clamp(dy / (rect.height * 0.6), -1, 1) * strength);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleUp = () => {
    setWindowDirection(-1);
    setWindowStart((prev) => Math.max(0, prev - 1));
  };

  const handleDown = () => {
    setWindowDirection(1);
    setWindowStart((prev) => Math.min(Math.max(0, cards.length - VISIBLE_THUMBNAILS), prev + 1));
  };

  const handleSelect = (index: number) => {
    if (index === activeIndex) return;
    setDirection(index > activeIndex ? 1 : -1);
    setActiveIndex(index);
  };

  // Կենտրոնական քարտի վրա ամեն click անելիս անցնում է հաջորդ քարտին,
  // իսկ վերջինին հասնելուց հետո վերադառնում է 1-ին քարտին
  const handleCardClick = () => {
    if (cards.length <= 1) return;

    const isLastCard = activeIndex === cards.length - 1;
    const nextIndex = isLastCard ? 0 : activeIndex + 1;

    setDirection(1);
    setActiveIndex(nextIndex);

    const maxStart = Math.max(0, cards.length - VISIBLE_THUMBNAILS);
    const targetWindowStart = clamp(
      nextIndex - Math.floor(VISIBLE_THUMBNAILS / 2),
      0,
      maxStart
    );

    if (targetWindowStart !== windowStart) {
      setWindowDirection(targetWindowStart > windowStart ? 1 : -1);
      setWindowStart(targetWindowStart);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-[500px] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#5600e3] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-[500px] flex items-center justify-center text-red-600">
        Չհաջողվեց բեռնել քարտերը։ Խնդրում ենք թարմացնել էջը։
      </div>
    );
  }

  if (cards.length === 0) {
    return null;
  }

  const activeCard = cards[activeIndex];
  const canGoUp = windowStart > 0;
  const canGoDown = windowStart < cards.length - VISIBLE_THUMBNAILS;
  const visibleThumbnails = cards.slice(windowStart, windowStart + VISIBLE_THUMBNAILS);

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full flex items-center py-10 px-4 sm:px-6 md:px-10 lg:px-16 md:py-14 md:min-h-[85vh] lg:min-h-screen overflow-hidden bg-gradient-to-br from-[#f3f0ff] via-[#eef2fb] to-[#e9e4ff]"
    >
      {/* Ֆոնի լույսի բծերը դանդաղ լողում են */}
      <motion.div
        className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#5600e3]/15 blur-3xl"
        animate={reduceMotion ? undefined : { x: [0, 60, 0], y: [0, 40, 0], scale: [1, 1.2, 1] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="pointer-events-none absolute -bottom-24 -right-16 w-96 h-96 rounded-full bg-[#9b5cff]/15 blur-3xl"
        animate={reduceMotion ? undefined : { x: [0, -50, 0], y: [0, -40, 0], scale: [1, 1.15, 1] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="relative w-full max-w-6xl 2xl:max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-6 md:gap-8 lg:gap-12">
        {/* Ձախ մաս՝ thumbnail-ների սահող ցուցակ */}
        <div className="order-2 md:order-1 flex flex-row md:flex-col items-center gap-3 md:gap-5">
          <motion.button
            onClick={handleUp}
            disabled={!canGoUp}
            whileHover={canGoUp ? { y: -3, scale: 1.1 } : undefined}
            whileTap={canGoUp ? { scale: 0.9 } : undefined}
            className={`p-1.5 rounded-full transition-colors duration-300 ${
              canGoUp ? 'text-[#5600e3] hover:text-white hover:bg-[#5600e3]' : 'text-gray-300 cursor-not-allowed'
            }`}
            aria-label="Վերև"
          >
            <ChevronUp className="w-6 h-6 md:w-7 md:h-7 max-md:-rotate-90" />
          </motion.button>

          <div className="flex flex-row md:flex-col gap-4 sm:gap-5 md:gap-7">
            <AnimatePresence initial={false} mode="popLayout" custom={windowDirection}>
              {visibleThumbnails.map((card) => {
                const realIndex = cards.indexOf(card);
                const isActive = realIndex === activeIndex;
                return (
                  <motion.button
                    key={card.id}
                    layout
                    initial={{ opacity: 0, y: windowDirection * 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: windowDirection * -24 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                    onClick={() => handleSelect(realIndex)}
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex flex-col items-center gap-2 focus:outline-none"
                  >
                    <motion.div
                      animate={{ scale: isActive ? 1.1 : 1, opacity: isActive ? 1 : 0.6 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                      className="relative w-20 h-14 sm:w-24 sm:h-16 md:w-28 md:h-[74px] lg:w-32 lg:h-[84px] rounded-lg overflow-hidden"
                    >
                      <img src={card.image} alt={card.title} className="w-full h-full object-cover" />
                      {/* Ակտիվ շրջանակը սահում է thumbnail-ից thumbnail */}
                      {isActive && (
                        <motion.span
                          layoutId="active-thumb-ring"
                          transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                          className="absolute inset-0 rounded-lg border-2 border-[#5600e3] shadow-[0_6px_20px_rgba(86,0,227,0.35)]"
                        />
                      )}
                    </motion.div>
                    <span
                      className={`text-[11px] sm:text-xs lg:text-sm text-center max-w-[90px] sm:max-w-[110px] lg:max-w-[130px] transition-colors duration-300 ${
                        isActive ? 'text-[#1f004d] font-semibold' : 'text-gray-500'
                      }`}
                    >
                      {card.title}
                    </span>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>

          <motion.button
            onClick={handleDown}
            disabled={!canGoDown}
            whileHover={canGoDown ? { y: 3, scale: 1.1 } : undefined}
            whileTap={canGoDown ? { scale: 0.9 } : undefined}
            className={`p-1.5 rounded-full transition-colors duration-300 ${
              canGoDown ? 'text-[#5600e3] hover:text-white hover:bg-[#5600e3]' : 'text-gray-300 cursor-not-allowed'
            }`}
            aria-label="Ներքև"
          >
            <ChevronDown className="w-6 h-6 md:w-7 md:h-7 max-md:-rotate-90" />
          </motion.button>
        </div>

        {/* Կենտրոն՝ ընտրված քարտի մեծ նկարը */}
        <div className="order-1 md:order-2 flex-1 min-w-0 w-full flex flex-col justify-center items-center min-h-[220px] sm:min-h-[280px] lg:min-h-[420px]">
          <div className="relative flex w-full items-center justify-center">
            {/* Քարտի հետևի լույսը՝ մկնիկի հետ հակառակ ուղղությամբ է շարժվում */}
            <motion.div
              style={{ x: reduceMotion ? 0 : glowX, y: reduceMotion ? 0 : glowY }}
              className="pointer-events-none absolute inset-0 m-auto h-3/4 w-3/4 rounded-full bg-[#5600e3]/25 blur-3xl"
            />

            {/* Քարտը փոխելիս օղակը ալիքի պես ընդլայնվում է */}
            {!reduceMotion && (
              <motion.span
                key={activeCard.id + '-ring'}
                initial={{ scale: 0.55, opacity: 0.55 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="pointer-events-none absolute inset-0 m-auto h-[70%] w-[70%] rounded-full border-2 border-[#5600e3]/40"
              />
            )}

            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={activeCard.id}
                custom={direction}
                variants={cardVariants}
                initial="enter"
                animate="center"
                exit="exit"
                onClick={handleCardClick}
                whileTap={{ scale: 0.97 }}
                style={{ transformPerspective: 1000 }}
                className="relative cursor-pointer"
              >
                {/* Անընդհատ թեթև «լողալը» */}
                <motion.div
                  animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <motion.div
                    ref={tiltRef}
                    className="relative"
                    style={{
                      rotateX: reduceMotion ? 0 : rotateX,
                      rotateY: reduceMotion ? 0 : rotateY,
                      transformPerspective: 900,
                    }}
                  >
                    <img
                      src={activeCard.image}
                      alt={activeCard.title}
                      draggable={false}
                      className="max-h-[200px] sm:max-h-[260px] md:max-h-[280px] lg:max-h-[360px] xl:max-h-[400px] max-w-full object-contain drop-shadow-xl select-none"
                    />
                    {/* Լույսի շողքը, որը հետևում է մկնիկին */}
                    {!reduceMotion && (
                      <motion.div
                        aria-hidden
                        style={{ background: glareBackground, opacity: glareOpacity }}
                        className="pointer-events-none absolute inset-0 rounded-[5%] mix-blend-soft-light"
                      />
                    )}
                  </motion.div>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Քարտի տակի ստվերը */}
          <motion.div
            style={{
              x: reduceMotion ? 0 : shadowX,
              rotate: reduceMotion ? 0 : shadowRotate,
              scaleX: reduceMotion ? 1 : shadowScaleX,
            }}
            className="mt-6 md:mt-10 lg:mt-12 h-3 md:h-4 w-2/3 rounded-full bg-[#1f004d]/20 blur-md"
          />

          {/* Համարի հաշվիչ՝ 01 / 21 */}
          <div className="mt-6 flex items-baseline gap-1.5 font-semibold text-[#1f004d]">
            <div className="relative h-8 w-9 overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                <motion.span
                  key={activeIndex}
                  custom={direction}
                  variants={counterVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute inset-0 text-2xl leading-8"
                >
                  {pad(activeIndex + 1)}
                </motion.span>
              </AnimatePresence>
            </div>
            <span className="text-sm text-[#5600e3]/60">/ {pad(cards.length)}</span>
          </div>
        </div>

        {/* Աջ մաս՝ վերնագիր, նկարագրություն, highlight-ներ, կոճակ */}
        <div className="order-3 flex-1 w-full max-w-md md:max-w-[17rem] lg:max-w-md xl:max-w-lg">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCard.id + '-info'}
              variants={infoContainer}
              initial="hidden"
              animate="show"
              exit="exit"
              className="flex flex-col gap-3 md:gap-4 items-center text-center md:items-start md:text-left"
            >
              {/* Վերնագիրը՝ բառ առ բառ */}
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1f004d]">
                {activeCard.title.split(' ').map((word, i) => (
                  <span key={i} className="mr-[0.25em] inline-block overflow-hidden align-bottom">
                    <motion.span variants={wordItem} className="inline-block">
                      {word}
                    </motion.span>
                  </span>
                ))}
              </h2>

              {activeCard.description && (
                <motion.p
                  variants={infoItem}
                  className="text-[#5600e3] text-sm md:text-base lg:text-lg leading-relaxed font-medium"
                >
                  {activeCard.description}
                </motion.p>
              )}

              {activeCard.highlights?.length > 0 && (
                <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-2">
                  {activeCard.highlights.map((h, i) => (
                    <motion.div
                      key={i}
                      variants={infoItem}
                      whileHover={{ y: -3 }}
                      className="rounded-full border border-white bg-white/70 px-3 py-1.5 text-sm shadow-sm backdrop-blur"
                    >
                      <span className="font-bold text-[#1f004d]">{h.stat}</span>{' '}
                      <span className="text-gray-500">{h.label}</span>
                    </motion.div>
                  ))}
                </div>
              )}

              <motion.a
                variants={infoItem}
                href={activeCard.detailsUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -2, scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="group relative mt-4 inline-block w-fit overflow-hidden rounded-full bg-[#5600e3] px-8 py-3 font-semibold text-white shadow-md transition-colors duration-300 hover:bg-[#4300b0] hover:shadow-[0_8px_24px_rgba(86,0,227,0.45)]"
              >
                {/* Hover-ի ժամանակ կոճակի վրայով լույսի շերտ է անցնում */}
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative">Մանրամասն</span>
              </motion.a>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default CardsSlider;