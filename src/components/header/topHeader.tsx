import { useState } from 'react';
import { MapPin, HelpCircle, Globe, Search, Menu, ChevronDown } from 'lucide-react';

interface NavLink {
  label: string;
  href: string;
}

interface TopHeaderProps {
  onMenuClick?: () => void;
}

const leftNavItems: NavLink[] = [
  { label: 'Անհատ', href: '#' },
  { label: 'Բիզնես', href: '#' },
  { label: 'Ակնթարթային վճարումներ', href: '#' },
  { label: 'Մեր մասին', href: '#' },
  { label: 'Նորություններ', href: '#' },
  { label: 'Բլոգ', href: '#' },
  { label: 'Կարիերա', href: '#' },
];

// lg-ից ցածր էկրաններին այս ամբողջ շարքը թաքնված է, իսկ բովանդակությունը
// հասանելի է burger մենյուում (MobileMenu), ուստի ոչինչ չի կորում կամ չի համընկնում։
export const TopHeader = ({ onMenuClick }: TopHeaderProps) => {
  const [activeItem, setActiveItem] = useState<string>('Անհատ');

  return (
    <div className="mx-auto hidden lg:flex items-center justify-between xl:justify-center gap-4 px-4 xl:px-6 py-2.5">
      {/* Ձախ կողմի հղումները */}
      <nav className="flex items-center gap-x-5 xl:gap-x-6 xl:pr-12 2xl:pr-[250px] whitespace-nowrap text-sm">
        {leftNavItems.map((item) => {
          const isActive = activeItem === item.label;
          return (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setActiveItem(item.label)}
              className={`relative shrink-0 py-1 transition-colors hover:text-purple-700 ${
                isActive ? 'font-bold text-purple-700' : 'text-gray-700'
              }`}
            >
              {/* Ակտիվ տեքստի վերևի մանուշակագույն գիծը */}
              {isActive && <span className="absolute -top-3 left-0 right-0 h-1 rounded-b bg-purple-700" />}
              {item.label}
            </a>
          );
        })}
      </nav>

      {/* Աջ կողմի Dropdown-ները և Իքոնները */}
      <div className="flex shrink-0 items-center gap-4 xl:gap-6 text-purple-700 font-medium text-sm">
        {/* Dropdown-ները երևում են միայն xl-ից սկսած, քանի որ ավելի փոքր լայնության վրա չեն տեղավորվում */}
        <button className="hidden xl:flex items-center space-x-1 whitespace-nowrap hover:opacity-80">
          <span>Առցանց հայտեր</span>
          <ChevronDown className="h-4 w-4" />
        </button>

        <button className="hidden xl:flex items-center space-x-1 whitespace-nowrap hover:opacity-80">
          <span>Հետադարձ կապ</span>
          <ChevronDown className="h-4 w-4" />
        </button>

        {/* Իքոններ */}
        <div className="flex items-center gap-4 text-gray-800 xl:ml-2">
          <button className="hover:text-purple-700 transition-colors" title="Քարտեզ">
            <MapPin className="h-5 w-5" />
          </button>
          <button className="hover:text-purple-700 transition-colors" title="Օգնություն">
            <HelpCircle className="h-5 w-5" />
          </button>
          <button className="hover:text-purple-700 transition-colors" title="Լեզու">
            <Globe className="h-5 w-5" />
          </button>
          <button className="hover:text-purple-700 transition-colors" title="Որոնում">
            <Search className="h-5 w-5" />
          </button>
          {/* xl-ից ցածր burger-ը BottomHeader-ում է, որ երկու հատ չլինի */}
          <button
            onClick={onMenuClick}
            className="hidden xl:block hover:text-purple-700 transition-colors"
            title="Մենյու"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};