import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Variants } from "motion/react";
import { ref, onValue } from "firebase/database";
import { db } from "../../lib/firebase";

interface PartnerItem {
  black: string;
  colored: string;
}

interface PartnersProps {
  handImgSrc?: string;
  allPartnersUrl?: string;
  onAllPartnersClick?: () => void;
}

/* ---------- Scroll անիմացիաներ ---------- */

const textContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.14, delayChildren: 0.1 },
  },
};

const riseItem: Variants = {
  hidden: { opacity: 0, y: 36 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 100, damping: 18 },
  },
};

/* ---------- Դեղին կետավոր շրջան ---------- */

const YellowDotsCircle: React.FC = () => {
  const rings = [
    { radius: 138, count: 44 },
    { radius: 122, count: 38 },
    { radius: 106, count: 32 },
    { radius: 90, count: 26 },
    { radius: 74, count: 20 },
    { radius: 58, count: 14 },
  ];

  return (
    <svg
      viewBox="0 0 290 290"
      className="pointer-events-none h-72 w-72 select-none sm:h-84 sm:w-84 lg:h-[400px] lg:w-[400px]"
      aria-hidden
    >
      {rings.map((ring, rIdx) =>
        Array.from({ length: ring.count }).map((_, i) => {
          const angle = (i / ring.count) * Math.PI * 2;
          const cx = 145 + ring.radius * Math.cos(angle);
          const cy = 145 + ring.radius * Math.sin(angle);
          return (
            <circle
              key={`${rIdx}-${i}`}
              cx={cx}
              cy={cy}
              r={2.6}
              fill="#facc15"
              opacity={0.85}
            />
          );
        }),
      )}
    </svg>
  );
};

const Partners: React.FC<PartnersProps> = ({
  handImgSrc = "https://www.evoca.am/img/hand.png",
  allPartnersUrl = "#",
  onAllPartnersClick,
}) => {
  const reduce = useReducedMotion();
  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [startIndex, setStartIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);

  useEffect(() => {
    const partnersRef = ref(db, "partners");
    const unsubscribe = onValue(
      partnersRef,
      (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const list: PartnerItem[] = (
            Array.isArray(data) ? data : Object.values(data)
          ).filter((item): item is PartnerItem =>
            Boolean(item && item.black && item.colored),
          );
          setPartners(list);
        } else {
          setPartners([]);
        }
        setLoading(false);
      },
      () => {
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const updateCount = () => {
      if (window.innerWidth < 640) {
        setVisibleCount(1);
      } else if (window.innerWidth < 1024) {
        setVisibleCount(2);
      } else {
        setVisibleCount(3);
      }
    };

    updateCount();
    window.addEventListener("resize", updateCount);
    return () => window.removeEventListener("resize", updateCount);
  }, []);

  const maxIndex = Math.max(0, partners.length - visibleCount);

  const handlePrev = () => {
    if (partners.length === 0) return;
    setStartIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    if (partners.length === 0) return;
    setStartIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const safeIndex = Math.min(startIndex, maxIndex);

  return (
    <section className="relative flex min-h-[85vh] w-full items-center overflow-hidden bg-white py-16 md:py-20 lg:py-24">
      <div className="flex w-full flex-col items-center gap-12 px-4 sm:px-6 lg:flex-row lg:items-center lg:gap-0 lg:pr-0 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        {/* Ձախ հատված՝ տեքստ + կոճակ (scroll-ի ժամանակ ներքևից վերև անիմացիայով) */}
        <motion.div
          variants={textContainer}
          initial={reduce ? "visible" : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          className="relative z-30 flex w-full flex-col items-start gap-6 lg:w-[34%] lg:pr-8"
        >
          <motion.h2
            variants={riseItem}
            className="text-3xl font-bold text-[#2b2d38] sm:text-4xl lg:text-[42px]"
          >
            Գործընկերներ
          </motion.h2>

          <motion.p
            variants={riseItem}
            className="text-base leading-relaxed text-[#4b4e5d] lg:text-[17px]"
          >
            Դարձեք Evocabank-ի Գործընկեր և եկեք միասին գնանք դեպի գունեղ նոր
            իրականություն։ Դառնալով Evoca ընտանիքի անդամ՝ Դուք մուտք կգործեք
            ժամանակակից և յուրահատուկ աշխարհ։ Մենք մշտապես բաց ենք հետաքրքիր
            առաջարկների ու համագործակցությունների համար։
          </motion.p>

          <motion.div variants={riseItem}>
            <a
              href={allPartnersUrl}
              onClick={(e) => {
                if (onAllPartnersClick) {
                  e.preventDefault();
                  onAllPartnersClick();
                }
              }}
              className="group mt-2 inline-flex items-center gap-2.5 rounded-full bg-[#efe6ff] px-7 py-3 text-base font-semibold text-[#5a00d6] transition hover:bg-[#e4d4ff]"
            >
              <span>Բոլոր գործընկերները</span>
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </a>
          </motion.div>
        </motion.div>

        {/* Աջ հատված՝ Սլայդեր + կցված դեղին շրջան և ձեռք */}
        <div className="relative mt-6 w-full lg:mt-0 lg:ml-32 lg:flex-1">
          {/* Մոբայլի համար ձեռք + դեղին շրջան սլայդերից վերև */}
          <div className="relative mb-6 flex items-center justify-center lg:hidden">
            <motion.div
              animate={reduce ? undefined : { rotate: 360 }}
              transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <YellowDotsCircle />
            </motion.div>
            <img
              src={handImgSrc}
              alt="Evoca partners"
              draggable={false}
              className="relative z-10 h-60 w-auto select-none object-contain sm:h-72"
            />
          </div>

          {/* Desktop-ի պտտվող դեղին կետավոր շրջանը՝ կենտրոնացած սլայդերի ձախ կլորացված եզրին */}
          <motion.div
            animate={reduce ? undefined : { rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute left-4 top-1/2 z-0 hidden -translate-x-1/2 -translate-y-1/2 lg:block"
          >
            <YellowDotsCircle />
          </motion.div>

          {/* Desktop-ի ձեռքը՝ սլայդերի ձախ անկյան վրա, ներքևի եզրին հավասար */}
          <img
            src={handImgSrc}
            alt="Evoca partners"
            draggable={false}
            className="pointer-events-none absolute bottom-0 left-0 z-20 hidden h-[345px] w-auto -translate-x-[72%] select-none object-contain lg:block"
          />

          {/* Մոխրագույն սլայդերը՝ կլորացված ձախ անկյուններով, ձգվող մինչև էջի աջ եզրը */}
          <div className="relative z-10 w-full rounded-2xl bg-[#f5f5f7] py-12 sm:py-14 lg:rounded-l-[28px] lg:rounded-r-none lg:py-20 lg:pl-12">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Նախորդ գործընկերը"
              className="absolute left-3 top-1/2 z-30 -translate-y-1/2 cursor-pointer p-2 text-[#5a00d6] transition hover:scale-110 lg:left-10"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            <div className="mx-10 overflow-hidden sm:mx-14 lg:ml-12 lg:mr-16">
              {loading ? (
                <div className="flex h-28 items-center justify-center text-sm text-gray-400">
                  Բեռնվում է...
                </div>
              ) : partners.length === 0 ? (
                <div className="flex h-28 items-center justify-center text-sm text-gray-400">
                  Գործընկերներ չեն գտնվել
                </div>
              ) : (
                <div
                  className="flex transition-transform duration-500 ease-out"
                  style={{
                    transform: `translateX(-${(safeIndex * 100) / visibleCount}%)`,
                  }}
                >
                  {partners.map((partner, idx) => (
                    <div
                      key={idx}
                      style={{ width: `${100 / visibleCount}%` }}
                      className="group relative flex shrink-0 items-center justify-center px-6 py-3"
                    >
                      <span className="pointer-events-none absolute right-0 top-1/2 h-28 w-px -translate-y-1/2 bg-gray-300/70" />

                      <div className="relative flex h-24 w-full max-w-[210px] cursor-pointer items-center justify-center sm:h-28">
                        <img
                          src={partner.black}
                          alt={`Partner ${idx + 1}`}
                          draggable={false}
                          className="max-h-full max-w-full select-none object-contain transition-opacity duration-300 group-hover:opacity-0"
                        />
                        <img
                          src={partner.colored}
                          alt={`Partner ${idx + 1}`}
                          draggable={false}
                          className="absolute inset-0 m-auto max-h-full max-w-full select-none object-contain opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Հաջորդ գործընկերը"
              className="absolute right-3 top-1/2 z-30 -translate-y-1/2 cursor-pointer p-2 text-[#5a00d6] transition hover:scale-110 sm:right-6"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Partners;
