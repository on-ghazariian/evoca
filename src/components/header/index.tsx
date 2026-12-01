import { useCallback, useEffect, useRef, useState } from 'react';
import { TopHeader } from './topHeader';
import { BottomHeader } from './bottomHeader';
import { MobileMenu } from './Mobilemenu';

export default function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const [isSticky, setIsSticky] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const handleScroll = () => {
      // Բարձրությունը չափվում է ամեն անգամ, ուստի պատուհանի չափը փոխելիս (TopHeader-ը
      // թաքնվում/երևում է) fixed բարը ճիշտ պահին է հայտնվում
      const headerHeight = headerRef.current?.offsetHeight ?? 0;
      setIsSticky(window.scrollY > headerHeight);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <>
      {/* Բնօրինակ header-ը՝ միշտ իր տեղում, բնականոն հոսքում */}
      <header ref={headerRef} className="w-full border-b border-gray-200 bg-white text-sm">
        <TopHeader onMenuClick={openMenu} />
        <BottomHeader onMenuClick={openMenu} />
      </header>

      {/* Fixed կրկնօրինակը՝ երևում է միայն scroll անելուց հետո */}
      <div
        className={`fixed top-0 left-0 z-50 w-full bg-white shadow-md transition-transform duration-300 ${
          isSticky ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <BottomHeader showMenuIcon onMenuClick={openMenu} />
      </div>

      <MobileMenu open={menuOpen} onClose={closeMenu} />
    </>
  );
}