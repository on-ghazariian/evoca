import React from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Variants } from "motion/react";

export interface NewsItem {
  title: string;
  /** e.g. "11.11.2026" */
  date: string;
  img: string;
  url: string;
  category: string;
  categoryUrl?: string;
  /** Color of the small vertical bar next to the category */
  accent?: string;
}

interface LatestNewsProps {
  /** Pass your own list (e.g. from Firebase). Falls back to the default 3 items. */
  news?: NewsItem[];
  title?: string;
  allNewsUrl?: string;
  allNewsLabel?: string;
}

const DEFAULT_NEWS: NewsItem[] = [
  {
    title: "EvocaTOUCH։ Best AI-Powered Mobile App 2026",
    date: "11.11.2026",
    img: "https://www.evoca.am/images-cache/news/1/17974235519251/439x320.jpg",
    url: "https://www.evoca.am/hy/news/prizes/new-award-evocatouch-best-ai-powered-mobile-app-2026",
    category: "Մրցանակներ",
    categoryUrl: "https://www.evoca.am/hy/news/prizes",
    accent: "#f9d923",
  },
  {
    title: "Evocabank՝ լավագույն թվային բանկը Հայաստանում 2026",
    date: "15.12.2026",
    img: "https://www.evoca.am/images-cache/news/1/17973393562234/439x320.png",
    url: "https://www.evoca.am/hy/news/prizes/best-digital-bank-2026-by-global-finance-magazine",
    category: "Մրցանակներ",
    categoryUrl: "https://www.evoca.am/hy/news/prizes",
    accent: "#f9d923",
  },
  {
    title: "Evoca Travel Card-ով՝ 40% զեղչ Yandex Go հավելվածում",
    date: "14.12.2026",
    img: "https://www.evoca.am/images-cache/news/1/17972368617296/439x320.png",
    url: "https://www.evoca.am/hy/news/products/pay-with-your-evoca-travel-card-on-yandex-go-and-get-discount",
    category: "Պրոդուկտներ",
    categoryUrl: "https://www.evoca.am/hy/news/products",
    accent: "#ff1fd1",
  },
];

/* ---------- Animations ---------- */

const gridVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.14 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 36 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 100, damping: 18 },
  },
};

const headerVariants: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 110, damping: 18 },
  },
};

/* ---------- Card ---------- */

const NewsCard: React.FC<{ item: NewsItem }> = ({ item }) => {
  const accent = item.accent ?? "#f9d923";

  return (
    <motion.li
      variants={cardVariants}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="group flex flex-col overflow-hidden rounded-[18px] bg-white shadow-[0_6px_26px_rgba(60,60,140,0.09)] transition-shadow duration-300 hover:shadow-[0_14px_36px_rgba(60,60,140,0.16)]"
    >
      {/* Image */}
      <a
        href={item.url}
        className="block aspect-[439/320] w-full overflow-hidden bg-[#e9e7f5]"
        tabIndex={-1}
        aria-hidden
      >
        <img
          src={item.img}
          alt=""
          loading="lazy"
          draggable={false}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </a>

      {/* Body */}
      <div className="flex flex-1 flex-col px-6 pb-6 pt-5 md:px-7 md:pb-7 md:pt-6">
        <a
          href={item.categoryUrl ?? "#"}
          className="flex w-fit items-center gap-2.5 text-[13px] font-semibold text-[#1f1b2e] md:text-sm"
        >
          <span
            className="h-5 w-[3px] rounded-full"
            style={{ backgroundColor: accent }}
          />
          {item.category}
        </a>

        <h3 className="mt-4 text-base font-bold leading-snug text-[#1f1b2e] md:text-[18px]">
          <a
            href={item.url}
            className="transition-colors duration-200 hover:text-[#6912e5] focus-visible:text-[#6912e5] focus-visible:outline-none"
          >
            {item.title}
          </a>
        </h3>

        <time className="mt-auto pt-7 text-[13px] font-medium text-[#c4c1d0]">
          {item.date}
        </time>
      </div>
    </motion.li>
  );
};

/* ---------- Section ---------- */

const LatestNews: React.FC<LatestNewsProps> = ({
  news = DEFAULT_NEWS,
  title = "Վերջին նորությունները",
  allNewsUrl = "https://www.evoca.am/hy/news",
  allNewsLabel = "Բոլոր նորությունները",
}) => {
  const reduce = useReducedMotion();

  if (news.length === 0) return null;

  return (
    <section className="w-full">
      <motion.div
        initial={reduce ? "visible" : "hidden"}
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        className="rounded-bl-[50px] rounded-tr-[90px] bg-[#f0f5ff] px-4 py-14 sm:px-8 md:rounded-bl-[80px] md:rounded-tr-[160px] md:py-20 lg:px-14 lg:py-24"
      >
        <div className="mx-auto w-full max-w-[1360px]">
          {/* Header */}
          <motion.div
            variants={headerVariants}
            className="mb-10 flex flex-wrap items-center justify-between gap-4 md:mb-14"
          >
            <h2 className="text-3xl font-bold tracking-tight text-[#2d2a3e] md:text-4xl lg:text-[40px]">
              {title}
            </h2>

            <motion.a
              href={allNewsUrl}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="group/btn inline-flex items-center gap-3 rounded-full bg-[#e3dcf6] px-7 py-3 text-sm font-semibold text-[#5600e3] transition-colors duration-200 hover:bg-[#d6cbf2]"
            >
              {allNewsLabel}
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 fill-none stroke-current stroke-[2.5] transition-transform duration-200 group-hover/btn:translate-x-1"
                aria-hidden
              >
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </motion.a>
          </motion.div>

          {/* Cards */}
          <motion.ul
            variants={gridVariants}
            className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10"
          >
            {news.map((item) => (
              <NewsCard key={item.url} item={item} />
            ))}
          </motion.ul>
        </div>
      </motion.div>
    </section>
  );
};

export default LatestNews;
