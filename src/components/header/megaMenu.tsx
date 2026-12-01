import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { X, ArrowRight, ChevronLeft } from 'lucide-react';

interface MegaMenuProps {
  open: boolean;
  onClose: () => void;
}

interface MenuLink {
  label: string;
  href: string;
}

interface MenuSection {
  title: string;
  links: MenuLink[];
}

interface TopItem {
  label: string;
  href: string;
  // Եթե կան sections՝ սեղմելիս/hover-ի ժամանակ բացվում է ենթամենյու, եթե ոչ՝ սովորական հղում է
  sections?: MenuSection[];
}

// Հղումները դեռ '#' են (ինչպես քո մյուս բաղադրիչներում), հետո կփոխես իրական route-երով
const links = (...labels: string[]): MenuLink[] => labels.map((label) => ({ label, href: '#' }));

const topItems: TopItem[] = [
  {
    label: 'Անհատ',
    href: '#',
    sections: [
      { title: 'Վարկեր', links: links('Վարկեր', 'Վարկային պատմություն և սքոր', 'Կարևոր տեղեկատվություն') },
      {
        title: 'Քարտեր',
        links: links(
          'Քարտեր',
          'Քարտերի տրամադրում և սպասարկում',
          'Սոցիալական ապահովության վճարային քարտեր',
          'Evoca Benefits',
        ),
      },
      { title: 'Ավանդներ', links: links('Ավանդներ', 'Կարևոր տեղեկատվություն') },
      {
        title: 'Հաշիվներ',
        links: links(
          'Evoca խնայողական հաշիվ',
          'Հաշիվների բացում և սպասարկում',
          'Առարկայազուրկ մետաղական հաշիվներ',
          'Ոչ ռեզիդենտ հաճախորդների հեռավար սպասարկում',
        ),
      },
      { title: 'Փոխանցումներ', links: links('Դրամական փոխանցումներ', 'Վճարային համակարգեր') },
      {
        title: 'Արժեթղթեր',
        links: links(
          'Ներդրումային ծառայություններ',
          'Պարտատոմսեր',
          'ՀԿԴ ծառայություններ',
          'Ռեպո/Հակադարձ Ռեպո գործարքներ',
          'EvocaINVEST',
        ),
      },
    ],
  },
  {
    label: 'Բիզնես',
    href: '#',
    sections: [
      { title: 'Վարկեր', links: links('Բիզնես վարկեր') },
      { title: 'Լիզինգ', links: links('Evoca Leasing', 'Հատուկ առաջարկ') },
      {
        title: 'Հաշիվներ',
        links: links('Հաշիվների բացում և սպասարկում', 'Առարկայազուրկ մետաղական հաշիվներ'),
      },
      { title: 'Ավանդներ', links: links('Դասական ավանդ') },
      {
        title: 'Արժեթղթերի շուկա',
        links: links(
          'Ներդրումային ծառայություններ',
          'Պարտատոմսեր',
          'ՀԿԴ ծառայություններ',
          'Ռեպո/Հակադարձ ռեպո գործարքներ',
          'EvocaINVEST',
        ),
      },
      {
        title: 'Առևտրի ֆինանսավորում',
        links: links('Երաշխիք', 'Ֆակտորինգային ֆինանսավորում', 'Ակրեդիտիվ', 'Ինկասո'),
      },
      {
        title: 'Դիջիթալ',
        links: links(
          'V-POS Տերմինալ',
          'POS Տերմինալ',
          'Սակագներ',
          'Տերմինալի տեղադրման հայտ',
          'Evoca Mobile POS՝ mPOS',
        ),
      },
      { title: 'Այլ', links: links('Պահատուփեր', 'Փոխանցումներ') },
    ],
  },
  { label: 'Ակնթարթային վճարումներ', href: '#' },
  {
    label: 'Մեր մասին',
    href: '#',
    sections: [
      {
        title: 'Evoca-ի մասին',
        links: links(
          'Ընդհանուր',
          'Կառուցվածք',
          'Բաժնետերեր',
          'Ղեկավարություն',
          'Գործընկերներ',
          'Մրցանակներ',
          'CSR',
          'Էվոկա ֆինանսական խումբ',
        ),
      },
      {
        title: 'Սակագներ',
        links: links(
          'Վարկեր ֆիզիկական անձանց',
          'Վարկեր իրավաբանական անձանց',
          'Միջնորդավճարների սակագները',
          'Ավանդների սակագներ',
          'Արխիվ',
        ),
      },
      {
        title: 'Հաշվետվություններ',
        links: links(
          'Աուդիտորական եզրակացություն',
          'Ֆինանսական հաշվետվություններ',
          'Ներդրողների համար',
          'Կիսամյակային հաշվետվություն',
          'Տարեկան հաշվետվություն',
        ),
      },
      { title: 'Հայտարարություններ', links: links('Հայտարարություններ') },
    ],
  },
  { label: 'Նորություններ', href: '#' },
  { label: 'Բլոգ', href: '#' },
  {
    label: 'Կարիերա',
    href: '#',
    sections: [
      {
        title: 'Evoca Լայֆ',
        links: links(
          'Մշակույթ',
          'Առավելություններ',
          'Հաճախ տրվող հարցեր',
          'Ինչպես ընդունվել աշխատանքի Evocabank-ում',
        ),
      },
      {
        title: 'Աշխատանք և պրակտիկա',
        links: links('Աշխատանք Evoca-ում', 'Ուսումնական պրակտիկա', 'EvocaBRIDGE'),
      },
    ],
  },
];

const DEFAULT_ITEM = 'Անհատ';

export const MegaMenu = ({ open, onClose }: MegaMenuProps) => {
  // Desktop-ում՝ ձախ ցանկում ընտրված կետը
  const [activeLabel, setActiveLabel] = useState(DEFAULT_ITEM);
  // Mobile-ում՝ բացված ենթամենյուի կետը (null = գլխավոր ցանկ)
  const [mobileLabel, setMobileLabel] = useState<string | null>(null);

  // Բաց ժամանակ՝ էջի scroll-ը կանգնեցնել և Escape-ով փակել
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  // Փակվելուց հետո (երբ վահանակն արդեն դուրս է սահել) վերադարձնել սկզբնական վիճակին
  useEffect(() => {
    if (open) return;
    const timer = setTimeout(() => {
      setActiveLabel(DEFAULT_ITEM);
      setMobileLabel(null);
    }, 600);
    return () => clearTimeout(timer);
  }, [open]);

  // Բացվելիս տարրերը հերթով (stagger) հայտնվում են՝ վահանակի հասնելուց հետո
  const reveal = (index: number, base = 350): CSSProperties => ({
    opacity: open ? 1 : 0,
    transform: open ? 'translateY(0)' : 'translateY(14px)',
    transition: 'opacity 0.45s ease, transform 0.45s ease',
    transitionDelay: open ? `${base + index * 60}ms` : '0ms',
  });

  const activeItem = topItems.find((item) => item.label === activeLabel);
  const mobileItem = topItems.find((item) => item.label === mobileLabel);

  return (
    <div className={`fixed inset-0 z-[60] ${open ? '' : 'pointer-events-none'}`} inert={!open}>
      {/* Էջը մթնում է, հետո վահանակը սահում է ներս */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/70 transition-opacity duration-500 ${open ? 'opacity-100' : 'opacity-0'}`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Մենյու"
        className={`absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* ================= DESKTOP (lg և ավելի մեծ) ================= */}
        <div className="hidden h-full lg:flex">
          {/* Ձախ մութ վահանակ՝ լոգո + հիմնական ցանկ */}
          <div
            className="relative flex w-[37%] shrink-0 flex-col pr-[75px]"
            style={{
              // Եթե /public/images/menu-bg.jpg ֆայլը չկա, ֆոնը մնում է մութ գրադիենտը
              backgroundImage:
                "url('/images/menu-bg.jpg'), linear-gradient(160deg, #1c1530 0%, #0b0912 60%, #150a2e 100%)",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="absolute inset-0 bg-black/35" />

            <a href="#" onClick={onClose} className="relative mt-14 self-end">
              <img
                src="/images/logo.png"
                alt="Evoca Bank Logo"
                className="h-[64px] w-[160px] object-contain object-right brightness-0 invert"
              />
            </a>

            <ul className="relative my-auto flex flex-col items-end gap-5 py-10 xl:gap-6">
              {topItems.map((item, i) => {
                const isActive = item.label === activeLabel;
                const classes = `relative block text-xl font-semibold transition-colors duration-300 xl:text-[22px] ${
                  isActive ? 'text-[#7a1cff]' : 'text-white hover:text-[#b98cff]'
                }`;
                return (
                  <li key={item.label} style={reveal(i)} className="relative">
                    {item.sections ? (
                      <button
                        onMouseEnter={() => setActiveLabel(item.label)}
                        onFocus={() => setActiveLabel(item.label)}
                        onClick={() => setActiveLabel(item.label)}
                        className={classes}
                      >
                        {item.label}
                      </button>
                    ) : (
                      <a href={item.href} onClick={onClose} className={classes}>
                        {item.label}
                      </a>
                    )}

                    {/* Ակտիվ կետի եռանկյունին՝ ուղղված դեպի աջ վահանակը */}
                    <span
                      aria-hidden
                      className={`absolute right-[-75px] top-1/2 h-0 w-0 -translate-y-1/2 border-y-[11px] border-r-[15px] border-y-transparent border-r-[#6400dc] transition-opacity duration-300 ${
                        isActive && item.sections ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Աջ մանուշակագույն վահանակ՝ ենթաբաժիններ */}
          <div className="relative flex-1 overflow-hidden bg-[#6400dc]">
            {/* Դեկորատիվ ձևեր ֆոնին */}
            <div className="pointer-events-none absolute -right-24 top-20 h-[140%] w-56 rotate-[-28deg] rounded-3xl bg-black/[0.06]" />
            <div className="pointer-events-none absolute bottom-24 left-16 h-16 w-16 rounded-full border-[10px] border-white/[0.06]" />

            <button
              onClick={onClose}
              aria-label="Փակել"
              className="absolute right-8 top-7 z-10 text-white/90 transition-all duration-300 hover:rotate-90 hover:text-white"
              style={reveal(0, 450)}
            >
              <X className="h-9 w-9" strokeWidth={1.25} />
            </button>

            <div className="relative h-full overflow-y-auto" style={reveal(0, 450)}>
              <div
                key={activeLabel}
                className="grid grid-cols-2 gap-x-12 gap-y-10 px-10 pb-16 pt-28 xl:gap-x-20 xl:px-[85px]"
              >
                {activeItem?.sections?.map((section, i) => (
                  <div key={section.title} className="menu-fade" style={{ animationDelay: `${i * 70}ms` }}>
                    <h3 className="mb-4 text-xl font-semibold text-white">{section.title}</h3>
                    <ul className="space-y-3">
                      {section.links.map((link) => (
                        <li key={link.label}>
                          <a
                            href={link.href}
                            onClick={onClose}
                            className="inline-block text-[15px] leading-snug text-white/80 transition-all duration-200 hover:translate-x-1 hover:text-white"
                          >
                            {link.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ================= MOBILE / TABLET (lg-ից փոքր) ================= */}
        <div className="relative flex h-full flex-col overflow-hidden bg-[#6400dc] lg:hidden">
          <div className="flex items-center justify-between px-6 pt-7">
            <a href="#" onClick={onClose}>
              <img
                src="/images/logo.png"
                alt="Evoca Bank Logo"
                className="h-[44px] w-[110px] object-contain object-left brightness-0 invert"
              />
            </a>
            <button
              onClick={onClose}
              aria-label="Փակել"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/30 text-white transition-colors hover:bg-black/50"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 pb-10 pt-8">
            {mobileItem?.sections ? (
              // Ենթամենյու՝ սեղմված կետի բաժինները
              <div key={mobileItem.label} className="menu-fade">
                <button
                  onClick={() => setMobileLabel(null)}
                  className="mb-6 flex items-center gap-2 text-base font-semibold text-white/90"
                >
                  <ChevronLeft className="h-5 w-5" />
                  {mobileItem.label}
                </button>

                <div className="space-y-8">
                  {mobileItem.sections.map((section) => (
                    <div key={section.title}>
                      <h3 className="mb-3 text-lg font-semibold text-white">{section.title}</h3>
                      <ul className="space-y-3">
                        {section.links.map((link) => (
                          <li key={link.label}>
                            <a
                              href={link.href}
                              onClick={onClose}
                              className="block text-[15px] leading-snug text-white/80 hover:text-white"
                            >
                              {link.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              // Գլխավոր ցանկ՝ հղումները հերթով են հայտնվում
              <ul>
                {topItems.map((item, i) => {
                  const rowClasses =
                    'flex w-full items-center justify-between border-b border-white/10 py-4 text-left text-base font-semibold text-white';
                  return (
                    <li key={item.label} style={reveal(i)}>
                      {item.sections ? (
                        <button onClick={() => setMobileLabel(item.label)} className={rowClasses}>
                          <span>{item.label}</span>
                          <ArrowRight className="h-4 w-4 text-white/80" />
                        </button>
                      ) : (
                        <a href={item.href} onClick={onClose} className={rowClasses}>
                          <span>{item.label}</span>
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes menuFade {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .menu-fade { animation: menuFade 0.4s ease-out both; }
      `}</style>
    </div>
  );
};
