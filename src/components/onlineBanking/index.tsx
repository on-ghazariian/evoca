import React from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Variants } from "motion/react";

interface MobileBankingSectionProps {
  /** Image shown INSIDE the laptop screen */
  laptopScreenSrc?: string;
  /** Image shown INSIDE the phone screen */
  phoneScreenSrc?: string;
  /** Laptop body (frame) */
  laptopFrameSrc?: string;
  /** Phone body (frame) */
  phoneFrameSrc?: string;
  /** QR code image */
  qrSrc?: string;
  appStoreUrl?: string;
  googlePlayUrl?: string;
  onPlayClick?: () => void;
}

/* Where the screen sits inside each frame image (percent of the frame).
   Tweak these 4 numbers per device if the screen is off by a few pixels. */
interface ScreenArea {
  top: string;
  left: string;
  width: string;
  height: string;
  radius: string;
}

const LAPTOP_SCREEN: ScreenArea = {
  top: "4.5%",
  left: "6.5%",
  width: "80.5%",
  height: "82%",
  radius: "4px",
};

const PHONE_SCREEN: ScreenArea = {
  top: "3.2%",
  left: "4.2%",
  width: "67.5%",
  height: "93.2%",
  radius: "14% / 6%",
};

/* ---------- Entrance variants ---------- */

const textContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.14, delayChildren: 0.25 },
  },
};

const riseItem: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 110, damping: 18 },
  },
};

const laptopIn: Variants = {
  hidden: { opacity: 0, x: -70, scale: 0.96 },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 70, damping: 18, delay: 0.1 },
  },
};

const phoneIn: Variants = {
  hidden: { opacity: 0, y: 90 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 70, damping: 16, delay: 0.45 },
  },
};

const shapeIn: Variants = {
  hidden: { opacity: 0, scale: 0.4 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 120, damping: 14, delay: 0.6 + i * 0.1 },
  }),
};

/* ---------- Floating shape wrapper ---------- */

interface FloatProps {
  index: number;
  className: string;
  children: React.ReactNode;
  y?: number;
  x?: number;
  rotate?: number;
  duration?: number;
}

const Floating: React.FC<FloatProps> = ({
  index,
  className,
  children,
  y = 12,
  x = 0,
  rotate = 0,
  duration = 5,
}) => {
  const reduce = useReducedMotion();

  return (
    <motion.div
      custom={index}
      variants={shapeIn}
      className={`pointer-events-none absolute ${className}`}
    >
      <motion.div
        animate={
          reduce
            ? undefined
            : {
                y: [0, -y, 0, y, 0],
                x: [0, x, 0, -x, 0],
                rotate: rotate ? [0, rotate, 0, -rotate, 0] : 0,
              }
        }
        transition={{
          duration,
          repeat: Infinity,
          ease: "easeInOut",
          delay: index * 0.3,
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

/* ---------- Decorative SVG shapes ---------- */

const YellowTriangle: React.FC = () => (
  <svg viewBox="0 0 80 80" className="h-full w-full drop-shadow-md" aria-hidden>
    <defs>
      <linearGradient id="yelGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffe866" />
        <stop offset="100%" stopColor="#e5a900" />
      </linearGradient>
    </defs>
    <polygon points="8,42 74,16 44,74" fill="url(#yelGrad)" />
    <polygon points="8,42 74,16 38,44" fill="#fff3a6" opacity="0.4" />
  </svg>
);

const GlassTriangle: React.FC = () => (
  <svg viewBox="0 0 80 80" className="h-full w-full drop-shadow-lg" aria-hidden>
    <polygon
      points="12,18 72,26 36,72"
      fill="rgba(255,255,255,0.12)"
      stroke="rgba(218,196,255,0.85)"
      strokeWidth="7"
      strokeLinejoin="round"
    />
  </svg>
);

const Zigzag: React.FC = () => (
  <svg viewBox="0 0 90 70" className="h-full w-full drop-shadow-md" aria-hidden>
    <defs>
      <linearGradient id="zigGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#c58bff" />
        <stop offset="100%" stopColor="#ff4fd8" />
      </linearGradient>
    </defs>
    <polyline
      points="12,10 12,32 45,32 45,56 78,56"
      fill="none"
      stroke="url(#zigGrad)"
      strokeWidth="12"
      strokeLinejoin="miter"
      strokeLinecap="butt"
    />
  </svg>
);

const SmallTriangle: React.FC<{ color?: string }> = ({ color = "#4300a8" }) => (
  <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden>
    <polygon points="8,10 34,20 12,34" fill={color} />
  </svg>
);

const DotGrid: React.FC = () => {
  const reduce = useReducedMotion();
  const dots = Array.from({ length: 5 * 7 });

  return (
    <div className="pointer-events-none absolute bottom-3 left-2 hidden grid-cols-5 gap-2 sm:grid md:bottom-5 md:left-3 md:gap-2.5">
      {dots.map((_, i) => (
        <motion.span
          key={i}
          className="h-1 w-1 rounded-full bg-white/75 md:h-1.5 md:w-1.5"
          animate={reduce ? undefined : { opacity: [0.3, 1, 0.3] }}
          transition={{
            duration: 2.6,
            repeat: Infinity,
            delay: (i % 5) * 0.18 + Math.floor(i / 5) * 0.12,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

/* ---------- Store badges ---------- */

const StoreButton: React.FC<{ href: string; small: string; label: string; icon: React.ReactNode }> = ({
  href,
  small,
  label,
  icon,
}) => (
  <motion.a
    href={href}
    target="_blank"
    rel="noreferrer"
    whileHover={{ y: -2, scale: 1.03 }}
    whileTap={{ scale: 0.97 }}
    className="flex h-10 items-center gap-2 rounded-md border border-white/40 bg-black px-3 text-white shadow-md sm:h-11 sm:gap-2.5 sm:px-3.5"
  >
    {icon}
    <span className="flex flex-col leading-none">
      <span className="text-[8px] tracking-wide text-white/85 sm:text-[9px]">{small}</span>
      <span className="mt-0.5 text-xs font-semibold sm:text-sm">{label}</span>
    </span>
  </motion.a>
);

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white sm:h-6 sm:w-6" aria-hidden>
    <path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.8-3-.8c-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.2.9-1.3 1.3-2.5 1.3-2.6 0 0-2.5-1-2.5-3.9zM14.2 5.8c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.9 1.1.1 2.1-.5 2.7-1.3z" />
  </svg>
);

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden>
    <path d="M3.5 2.5v19l10-9.5z" fill="#00d2ff" />
    <path d="M3.5 2.5l12.5 7-2.5 2.5z" fill="#00f076" />
    <path d="M3.5 21.5l12.5-7-2.5-2.5z" fill="#ff3a44" />
    <path d="M16 9.5l4 2.5-4 2.5-2.5-2.5z" fill="#ffd400" />
  </svg>
);

/* ---------- Device: frame as background + screen image on top ---------- */

const Device: React.FC<{
  frameSrc: string;
  screenSrc: string;
  area: ScreenArea;
  alt: string;
  className?: string;
  overlay?: React.ReactNode;
}> = ({ frameSrc, screenSrc, area, alt, className = "", overlay }) => (
  <div className={`relative ${className}`}>
    <img
      src={frameSrc}
      alt=""
      aria-hidden
      draggable={false}
      className="relative z-0 block h-auto w-full select-none"
    />
    <div
      className="absolute z-10 overflow-hidden"
      style={{
        top: area.top,
        left: area.left,
        width: area.width,
        height: area.height,
        borderRadius: area.radius,
      }}
    >
      <img
        src={screenSrc}
        alt={alt}
        draggable={false}
        className="block h-full w-full select-none object-fill"
      />
      {overlay}
    </div>
  </div>
);

/* ---------- Main section ---------- */

const MobileBankingSection: React.FC<MobileBankingSectionProps> = ({
  laptopScreenSrc = "https://www.evoca.am/images-cache/banners/1/16170067683633/485x304.jpg",
  phoneScreenSrc = "https://www.evoca.am/images-cache/banners/1/16153622710205/140x300.jpg",
  laptopFrameSrc = "https://www.evoca.am/img/macbook.png",
  phoneFrameSrc = "https://www.evoca.am/img/iPhone.png",
  qrSrc = "https://www.evoca.am/images-cache/banners/1/16136269557179/101x101.png",
  appStoreUrl = "#",
  googlePlayUrl = "#",
  onPlayClick,
}) => {
  const reduce = useReducedMotion();

  return (
    <section className="w-full pt-3 sm:pt-4 md:pt-6">
      <motion.div
        initial={reduce ? "visible" : "hidden"}
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="relative mx-auto flex w-full flex-col items-center justify-between gap-8 overflow-hidden rounded-tl-[80px] bg-gradient-to-br from-[#5900e0] via-[#5500e4] to-[#4b00c8] px-4 pb-12 pt-14 sm:rounded-tl-[140px] sm:px-8 sm:pb-14 sm:pt-16 md:min-h-[460px] md:flex-row md:gap-6 md:rounded-tl-[200px] md:px-10 md:py-12 lg:min-h-[520px] lg:gap-10 lg:rounded-tl-[240px] lg:px-16 xl:px-24"
      >
        {/* Decorative floating shapes */}
        <Floating
          index={0}
          className="left-[20%] top-[4%] h-3.5 w-3.5 sm:left-[24%] sm:top-[6%] sm:h-5 sm:w-5"
          y={6}
          rotate={20}
          duration={4.2}
        >
          <SmallTriangle color="#4400ad" />
        </Floating>

        <Floating
          index={1}
          className="left-1 top-[28%] h-8 w-8 sm:top-[35%] sm:h-11 sm:w-11 md:left-2 md:top-[50%] md:h-14 md:w-14"
          y={10}
          rotate={12}
          duration={5.5}
        >
          <YellowTriangle />
        </Floating>

        <Floating
          index={2}
          className="right-3 top-6 h-9 w-9 sm:right-6 sm:top-8 sm:h-12 sm:w-12 md:right-8 md:top-10 md:h-14 md:w-14 lg:right-12 lg:h-16 lg:w-16"
          y={8}
          x={5}
          rotate={14}
          duration={6}
        >
          <GlassTriangle />
        </Floating>

        <Floating
          index={3}
          className="bottom-4 right-4 h-9 w-11 sm:bottom-6 sm:right-8 sm:h-12 sm:w-14 md:bottom-8 md:right-10 lg:bottom-10 lg:right-16 lg:h-16 lg:w-20"
          y={8}
          x={6}
          rotate={6}
          duration={5}
        >
          <Zigzag />
        </Floating>

        <DotGrid />

        {/* Left: Laptop + Phone side by side across all screen sizes */}
        <div className="relative z-10 flex w-full items-center justify-center gap-3 sm:gap-5 md:w-[56%] md:justify-start md:gap-5 lg:w-[57%] lg:gap-8 xl:gap-12">
          <motion.div
            variants={laptopIn}
            className="w-[72%] max-w-[360px] shrink-0 sm:w-[68%] sm:max-w-[440px] md:w-[71%] md:max-w-[520px] lg:max-w-[560px]"
          >
            <Device
              frameSrc={laptopFrameSrc}
              screenSrc={laptopScreenSrc}
              area={LAPTOP_SCREEN}
              alt="Evoca online banking on laptop"
              overlay={
                <button
                  type="button"
                  onClick={onPlayClick}
                  aria-label="Play video"
                  className="group absolute inset-0 flex items-center justify-center bg-black/5 transition hover:bg-black/15"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 transition group-hover:scale-110 sm:h-14 sm:w-14 lg:h-16 lg:w-16">
                    <svg
                      viewBox="0 0 24 24"
                      className="ml-0.5 h-5 w-5 sm:ml-1 sm:h-7 sm:w-7 lg:h-8 lg:w-8"
                      aria-hidden
                    >
                      <polygon
                        points="6,4 20,12 6,20"
                        fill="none"
                        stroke="#29d4ff"
                        strokeWidth="2.2"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </button>
              }
            />
          </motion.div>

          <motion.div
            variants={phoneIn}
            className="w-[27%] max-w-[140px] shrink-0 translate-y-5 sm:w-[26%] sm:max-w-[170px] sm:translate-y-7 md:w-[27%] md:max-w-[195px] md:translate-y-10 lg:w-[28%] lg:max-w-[215px] lg:translate-y-12 mt-[70px]"
          >
            <motion.div
              animate={reduce ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <Device
                frameSrc={phoneFrameSrc}
                screenSrc={phoneScreenSrc}
                area={PHONE_SCREEN}
                alt="Evoca mobile app"
              />
            </motion.div>
          </motion.div>
        </div>

        {/* Right: Text + QR + Store buttons */}
        <motion.div
          variants={textContainer}
          className="relative z-10 flex w-full max-w-lg flex-col items-center gap-4 text-center md:w-[44%] md:items-start md:gap-5 md:text-left lg:w-[43%]"
        >
          <motion.h2
            variants={riseItem}
            className="text-2xl font-bold leading-tight text-white sm:text-3xl lg:text-[34px] xl:text-4xl"
          >
            Օնլայն և մոբայլ բանկինգ
          </motion.h2>

          <motion.p
            variants={riseItem}
            className="text-sm leading-relaxed text-white/95 sm:text-base lg:text-[17px]"
          >
            Evocabank-ը արագ, պարզ և նորարար ծառայություններ մատուցող բանկ է, որն
            առանձնանում է տեղեկատվական նորագույն տեխնոլոգիաների ակտիվ կիրառմամբ։
          </motion.p>

          <motion.div
            variants={riseItem}
            className="mt-1 flex w-full flex-col items-center gap-4 sm:flex-row sm:justify-center sm:gap-5 md:justify-start"
          >
            <motion.img
              src={qrSrc}
              alt="QR"
              draggable={false}
              whileHover={{ scale: 1.05 }}
              className="h-20 w-20 shrink-0 rounded-sm bg-white p-1.5 object-contain shadow-md sm:h-24 sm:w-24"
            />

            <div className="flex flex-col items-center gap-2.5 md:items-start md:gap-3">
              <span className="text-xs font-medium text-white/95 sm:text-sm">
                Ներբեռնել հավելվածները՝
              </span>
              <div className="flex flex-wrap justify-center gap-2.5 sm:gap-3 md:justify-start">
                <StoreButton
                  href={appStoreUrl}
                  small="Download on the"
                  label="App Store"
                  icon={<AppleIcon />}
                />
                <StoreButton
                  href={googlePlayUrl}
                  small="Get it on"
                  label="Google Play"
                  icon={<PlayIcon />}
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default MobileBankingSection;