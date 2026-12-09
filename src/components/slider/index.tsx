import React, { useEffect, useState } from 'react';
import { ref, get } from 'firebase/database';
import { db } from '../../lib/firebase';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import { motion, useReducedMotion } from 'motion/react';
import type { Variants } from 'motion/react';


import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

interface SlideData {
  backgroundColor: string;
  body: string;
  img: string;
  title: string;
  url: string;
}

const textContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.18,
      delayChildren: 0.12,
    },
  },
};

const dropDownItemVariants: Variants = {
  hidden: { opacity: 0, y: -48 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 110,
      damping: 20,
      mass: 0.8,
    },
  },
};

const dropDownImageVariants: Variants = {
  hidden: { opacity: 0, y: -64, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 105,
      damping: 20,
      mass: 0.85,
      delay: 0.18,
    },
  },
};

const EvocaSlider: React.FC = () => {
  const [slides, setSlides] = useState<SlideData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const slidesRef = ref(db, 'slides');
        const snapshot = await get(slidesRef);

        if (snapshot.exists()) {
          const data = snapshot.val();
          const formattedSlides = Array.isArray(data)
            ? data.filter((item) => item !== null)
            : Object.values(data);

          setSlides(formattedSlides as SlideData[]);
        } else {
          setSlides([]);
        }
      } catch (err) {
        console.error('Failed to fetch slides:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchSlides();
  }, []);

  if (loading) {
    return <div className="w-full h-[400px] flex items-center justify-center">Բեռնվում է...</div>;
  }

  if (error) {
    return (
      <div className="w-full h-[400px] flex items-center justify-center text-red-600">
        Չհաջողվեց բեռնել սլայդերը։ Խնդրում ենք թարմացնել էջը։
      </div>
    );
  }

  if (slides.length === 0) {
    return null;
  }

  return (
    <div className="w-full relative group">
<Swiper
  modules={[Navigation, Pagination, Autoplay]}
  navigation
  pagination={{ clickable: true }}
  autoplay={
    reduceMotion
      ? false
      : {
          delay: 4000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }
  }
  loop={true}
  speed={900}
  className="w-full h-[550px]"
>
        {slides.map((slide, index) => (
          <SwiperSlide key={index}>
            {({ isActive }) => (
              <div
                className="rounded-bl-[100px] w-full h-full flex flex-col md:flex-row items-center justify-between px-8 md:px-24 py-10 overflow-hidden"
                style={{ backgroundColor: slide.backgroundColor }}
              >
                {/* Ձախ մաս՝ տեքստերն ու կոճակը դանդաղ վերևից ներքև են իջնում */}
                <motion.div
                  key={isActive ? `slide-text-active-${index}` : `slide-text-idle-${index}`}
                  variants={textContainerVariants}
                  initial={reduceMotion ? 'visible' : 'hidden'}
                  animate={isActive ? 'visible' : 'hidden'}
                  className="flex flex-col items-start justify-center max-w-xl space-y-6 z-10"
                >
                  <motion.h2
                    variants={dropDownItemVariants}
                    className="text-3xl md:text-5xl font-bold text-[#3d2c5e] leading-tight font-sans"
                  >
                    {slide.title}
                  </motion.h2>

                  <motion.p
                    variants={dropDownItemVariants}
                    className="text-lg md:text-xl text-gray-700 font-medium"
                  >
                    {slide.body}
                  </motion.p>

                  <motion.a
                    variants={dropDownItemVariants}
                    href={slide.url}
                    className="mt-4 bg-[#5600e3] hover:bg-[#4300b0] text-white py-3 px-8 rounded-full font-semibold transition-colors duration-300 shadow-md"
                  >
                    Ծանոթանալ պայմաններին
                  </motion.a>
                </motion.div>

                {/* Աջ մաս՝ նկարը իջնում է վերևից և թեթև շարժվում (առանց hover անիմացիայի) */}
                <div className="h-full w-full md:w-1/2 flex items-center justify-end relative mt-8 md:mt-0">
                  <motion.div
                    key={isActive ? `slide-img-active-${index}` : `slide-img-idle-${index}`}
                    variants={dropDownImageVariants}
                    initial={reduceMotion ? 'visible' : 'hidden'}
                    animate={isActive ? 'visible' : 'hidden'}
                    className="h-full flex items-center justify-end"
                  >
                    <motion.img
                      src={slide.img}
                      alt={slide.title}
                      draggable={false}
                      animate={reduceMotion || !isActive ? undefined : { y: [0, -8, 0] }}
                      transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                      className="max-h-[90%] md:max-h-full object-contain relative z-10 select-none"
                    />
                  </motion.div>
                </div>
              </div>
            )}
          </SwiperSlide>
        ))}
      </Swiper>

      <style>{`
        .swiper-button-next, .swiper-button-prev {
          color: #5600e3 !important;
          transform: scale(0.6);
          top: 90%;
        }
        .swiper-pagination-bullet {
          background-color: #5600e3 !important;
          opacity: 0.5;
          transition: all 0.3s ease;
        }
        .swiper-pagination-bullet-active {
          opacity: 1;
          transform: scale(1.2);
        }
      `}</style>
    </div>
  );
};

export default EvocaSlider;