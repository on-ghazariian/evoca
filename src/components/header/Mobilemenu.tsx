import { useEffect, useState } from 'react';
import { X, ChevronDown } from 'lucide-react';

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

interface LinkItem {
  label: string;
  href: string;
}

// Հիմնական նավիգացիա (նույնը, ինչ BottomHeader-ում)
const mainLinks: LinkItem[] = [
  { label: 'Վարկեր', href: '#' },
  { label: 'Քարտեր', href: '#' },
  { label: 'Ավանդներ', href: '#' },
  { label: 'Հաշիվներ', href: '#' },
  { label: 'Փոխանցումներ', href: '#' },
  { label: 'Արժեթղթեր', href: '#' },
  { label: 'EvocaSALARY', href: '#' },
  { label: 'EvocaTOUCH', href: '#' },
];

// Վերին նավիգացիա (նույնը, ինչ TopHeader-ում)
const topLinks: LinkItem[] = [
  { label: 'Անհատ', href: '#' },
  { label: 'Բիզնես', href: '#' },
  { label: 'Ակնթարթային վճարումներ', href: '#' },
  { label: 'Մեր մասին', href: '#' },
  { label: 'Նորություններ', href: '#' },
  { label: 'Բլոգ', href: '#' },
  { label: 'Կարիերա', href: '#' },
];

const onlineApplications: LinkItem[] = [
  { label: 'ՓՄՁ վարկավորում', href: '#' },
  { label: 'Visa Infinite', href: '#' },
  { label: 'MasterCard Gold', href: '#' },
  { label: 'Visa Gold', href: '#' },
];

const phones: LinkItem[] = [
  { label: '+374 10 605555', href: 'tel:+37410605555' },
  { label: '+374 98 205555', href: 'tel:+37498205555' },
  { label: '+374 99 605555', href: 'tel:+37499605555' },
  { label: '8444', href: 'tel:8444' },
];

const languages = ['ՀԱՅ', 'ENG', 'РУС'];

interface AccordionProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const Accordion = ({ title, isOpen, onToggle, children }: AccordionProps) => (
  <div className="border-b border-gray-100">
    <button
      onClick={onToggle}
      aria-expanded={isOpen}
      className="flex w-full items-center justify-between py-3 text-left text-base font-medium text-purple-700"
    >
      <span>{title}</span>
      <ChevronDown className={`h-5 w-5 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
    </button>
    <div
      className={`grid transition-[grid-template-rows] duration-300 ease-out ${
        isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
      }`}
    >
      <div className="overflow-hidden">
        <div className="pb-3">{children}</div>
      </div>
    </div>
  </div>
);

export const MobileMenu = ({ open, onClose }: MobileMenuProps) => {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [activeLang, setActiveLang] = useState('ՀԱՅ');

  // Մենյուի բաց ժամանակ՝ էջի scroll-ը կանգնեցնել և Escape-ով փակել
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

  const toggle = (name: string) => setExpanded((prev) => (prev === name ? null : name));

  return (
    <div className={`fixed inset-0 z-[60] ${open ? '' : 'pointer-events-none'}`} inert={!open}>
      {/* Մութ ֆոն՝ սեղմելիս փակվում է */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Մենյու"
        className={`absolute right-0 top-0 flex h-full w-[88%] max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Վերնագիր և փակելու կոճակ */}
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <span className="text-lg font-bold text-[#1f004d]">Մենյու</span>
          <button
            onClick={onClose}
            aria-label="Փակել"
            className="rounded-full p-1.5 text-gray-700 transition-colors hover:bg-gray-100 hover:text-purple-700"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <a
            href="https://online.evoca.am/OnlineBanking/Web"
            className="mb-4 block rounded-full bg-[#6400dc] px-6 py-3 text-center text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#5200b6]"
          >
            EvocaONLINE
          </a>

          {/* Հիմնական հղումներ */}
          <nav className="mb-2">
            {mainLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={onClose}
                className="block border-b border-gray-100 py-3 text-base font-medium text-black transition-colors hover:text-[#6400dc]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <Accordion title="Առցանց հայտեր" isOpen={expanded === 'apps'} onToggle={() => toggle('apps')}>
            {onlineApplications.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={onClose}
                className="block py-2 pl-3 text-sm text-gray-700 hover:text-purple-700"
              >
                {item.label}
              </a>
            ))}
          </Accordion>

          <Accordion title="Հետադարձ կապ" isOpen={expanded === 'contact'} onToggle={() => toggle('contact')}>
            {phones.map((item) => (
              <a key={item.label} href={item.href} className="block py-2 pl-3 text-sm text-gray-700 hover:text-purple-700">
                {item.label}
              </a>
            ))}
            <a href="#" className="block py-2 pl-3 text-sm font-medium text-purple-700">
              Պատվիրել զանգ
            </a>
          </Accordion>

          {/* Վերին հղումները */}
          <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm text-gray-700">
            {topLinks.map((item) => (
              <a key={item.label} href={item.href} onClick={onClose} className="hover:text-purple-700">
                {item.label}
              </a>
            ))}
          </div>

          {/* Լեզուներ */}
          <div className="mt-6 flex gap-2">
            {languages.map((lang) => (
              <button
                key={lang}
                onClick={() => setActiveLang(lang)}
                className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                  activeLang === lang
                    ? 'border-[#6400dc] bg-[#6400dc] text-white'
                    : 'border-gray-200 text-gray-700 hover:border-purple-700 hover:text-purple-700'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};