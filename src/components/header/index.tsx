import { useCallback, useEffect, useRef, useState } from 'react';
import { TopHeader } from './topHeader';
import { BottomHeader } from './bottomHeader';
import { MobileMenu } from './Mobilemenu';

export default function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const lastScrollY = useRef(0);
  const [isSticky, setIsSticky] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    lastScrollY.current = Math.max(0, window.scrollY);

    const handleScroll = () => {
      const currentScrollY = Math.max(0, window.scrollY);
      const headerHeight = headerRef.current?.offsetHeight ?? 0;

      if (currentScrollY <= headerHeight) {
        setIsSticky(false);
        lastScrollY.current = currentScrollY;
        return;
      }

      if (Math.abs(currentScrollY - lastScrollY.current) < 4) {
        return;
      }

      if (currentScrollY > lastScrollY.current) {
        // Ներքև scroll անելիս՝ մնում է
        setIsSticky(true);
      } else {
        // Վերև scroll անելիս՝ թաքնվում է
        setIsSticky(false);
      }

      lastScrollY.current = currentScrollY;
    };

    const handleResize = () => {
      const headerHeight = headerRef.current?.offsetHeight ?? 0;
      if (window.scrollY <= headerHeight) {
        setIsSticky(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <>
      {/* Բնօրինակ header-ը՝ միշտ իր տեղում, բնականոն հոսքում */}
      <header ref={headerRef} className="w-full border-b border-gray-200 bg-white text-sm">
        <TopHeader onMenuClick={openMenu} />
        <BottomHeader onMenuClick={openMenu} />
      </header>

      {/* Fixed կրկնօրինակը՝ երևում է ներքև scroll անելիս, թաքնվում է վերև scroll անելիս */}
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