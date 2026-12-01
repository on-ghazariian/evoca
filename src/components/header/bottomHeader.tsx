import { Menu } from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
}

const navItems: NavItem[] = [
  { label: 'Վարկեր', href: '#' },
  { label: 'Քարտեր', href: '#' },
  { label: 'Ավանդներ', href: '#' },
  { label: 'Հաշիվներ', href: '#' },
  { label: 'Փոխանցումներ', href: '#' },
  { label: 'Արժեթղթեր', href: '#' },
  { label: 'EvocaSALARY', href: '#' },
  { label: 'EvocaTOUCH', href: '#' },
];

interface BottomHeaderProps {
  // true՝ burger-ը ցույց տալ նաև մեծ էկրաններին (fixed/sticky տարբերակում)
  showMenuIcon?: boolean;
  onMenuClick?: () => void;
}

export const BottomHeader = ({ showMenuIcon = false, onMenuClick }: BottomHeaderProps) => {
  return (
    <div className="w-full border-b border-gray-100 bg-white py-2 md:py-3 shadow-sm">
      <div className="mx-auto flex items-center justify-between gap-3 px-3 sm:px-5 lg:px-7">
        {/* Լոգոն փոքրանում է էկրանի հետ, object-contain-ը թույլ չի տալիս ձգվել */}
        <a href="#" className="flex shrink-0 items-center xl:mr-8">
          <img
            src="/images/logo.png"
            alt="Evoca Bank Logo"
            className="h-[44px] w-[110px] sm:h-[60px] sm:w-[150px] lg:h-[80px] lg:w-[200px] object-contain object-left"
          />
        </a>

        {/* Կենտրոնական նավիգացիա՝ երևում է միայն xl-ից սկսած, ավելի փոքր էկրաններին այն burger մենյուում է */}
        <nav className="hidden xl:flex flex-1 min-w-0 items-center gap-x-4 2xl:gap-x-8 whitespace-nowrap text-sm font-medium text-black">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="shrink-0 transition-colors hover:text-[#6400dc]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto xl:ml-4 flex shrink-0 items-center gap-3 sm:gap-4">
          <a
            href="https://online.evoca.am/OnlineBanking/Web"
            className="whitespace-nowrap rounded-full bg-[#6400dc] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#5200b6] sm:px-6 sm:py-2 sm:text-sm"
          >
            EvocaONLINE
          </a>

          <button
            onClick={onMenuClick}
            aria-label="Մենյու"
            title="Մենյու"
            className={`text-gray-800 transition-colors hover:text-purple-700 ${showMenuIcon ? '' : 'xl:hidden'}`}
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>
    </div>
  );
};