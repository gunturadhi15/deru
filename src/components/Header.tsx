import { Menu, ShoppingBag, X } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from 'motion/react';
import { useState } from 'react';
import { ASSETS_PATHS, STORE_INFO } from '../data/deruData';
import { EASE_EDITORIAL } from '../utils/motionTokens';

interface HeaderProps {
  cartCount: number;
  onOpenCartDrawer: () => void;
  onNavigateHome?: () => void;
}

const NAV_LINKS = [
  { href: '#menu', label: 'Menu' },
  { href: '#paket-acara', label: 'Paket acara' },
  { href: '#pesanan', label: 'Pesanan' },
  { href: '#jam-lokasi', label: 'Jam & lokasi' },
] as const;

export function Header({
  cartCount,
  onOpenCartDrawer,
  onNavigateHome,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 48;
    if (next !== scrolled) setScrolled(next);
  });

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        scrolled ? 'px-3 pt-2.5 sm:px-6 sm:pt-3' : 'px-0 pt-0'
      }`}
    >
      <div
        className={`mx-auto transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          scrolled
            ? 'max-w-5xl rounded-full border border-[#F3E9D2]/18 bg-[#1F2B18]/94 px-4 text-[#F3E9D2] shadow-[0_12px_32px_-12px_rgba(15,24,10,0.45)] backdrop-blur-md sm:px-5'
            : 'max-w-full border-b border-[#F3E9D2]/12 bg-[#1F2B18] text-[#F3E9D2]'
        }`}
      >
        <div
          className={`mx-auto flex h-16 items-center justify-between gap-2 ${
            scrolled ? '' : 'max-w-6xl px-4 sm:px-6'
          }`}
        >
          <a
            href="#beranda"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateHome?.();
            }}
            className="flex min-w-0 items-center gap-2.5 rounded-full py-1 pr-2 focus-visible:outline-[#F3E9D2]"
          >
            <img
              src={ASSETS_PATHS.logo}
              alt="Logo Gerai Deru"
              className="h-8 w-8 shrink-0 object-contain"
            />
            <span className="truncate text-sm font-bold tracking-tight text-[#FFFDF7] sm:text-base">
              <span className="sm:hidden">{STORE_INFO.shortName}</span>
              <span className="hidden sm:inline">{STORE_INFO.name}</span>
            </span>
          </a>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[#F3E9D2]/78 transition-colors duration-200 hover:text-[#FFFDF7]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCartDrawer();
              }}
              className={`btn-press inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold sm:px-4 sm:text-sm ${
                cartCount > 0
                  ? 'bg-[#4C6B32] text-[#FFFDF7] hover:bg-[#3D5727]'
                  : 'border border-[#F3E9D2]/25 bg-transparent text-[#F3E9D2] hover:bg-[#F3E9D2]/10'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Pesanan</span>
              <span
                aria-label={`${cartCount} item di pesanan`}
                className="tabular-nums text-xs opacity-90"
              >
                ({cartCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F3E9D2]/25 text-[#F3E9D2] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {mobileMenuOpen ? (
            <motion.nav
              aria-label="Navigasi ponsel"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
              className={`overflow-hidden border-t border-[#F3E9D2]/12 md:hidden ${
                scrolled ? 'rounded-b-3xl' : ''
              }`}
            >
              <ul className="flex flex-col gap-1 px-4 py-3">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block rounded-full px-3.5 py-2 text-sm font-medium text-[#F3E9D2]/90 hover:bg-[#F3E9D2]/10"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
