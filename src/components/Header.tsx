import { ASSETS_PATHS, type StoreSettingsRow } from '../shared';
import { Menu, ShoppingBag, X } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from 'motion/react';
import { useState } from 'react';
import { useLanguage } from '../i18n/useLanguage';
import { EASE_EDITORIAL } from '../utils/motionTokens';
import { LanguageSwitcher } from './LanguageSwitcher';

interface HeaderProps {
  storeSettings: StoreSettingsRow;
  cartCount: number;
  onOpenCartDrawer: () => void;
}

export function Header({
  storeSettings,
  cartCount,
  onOpenCartDrawer,
}: HeaderProps) {
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  const navLinks = [
    { href: '#menu', label: t.nav.menu },
    { href: '#paket-acara', label: t.nav.packages },
    { href: '#pesanan', label: t.nav.order },
    { href: '#jam-lokasi', label: t.nav.hoursLocation },
  ] as const;

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 48;
    if (next !== scrolled) setScrolled(next);
  });

  const shortBrand = storeSettings.nama.includes('Deru')
    ? 'Deru'
    : storeSettings.nama;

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
            onClick={() => setMobileMenuOpen(false)}
            className="flex min-w-0 items-center gap-2 rounded-full py-1 pr-1 focus-visible:outline-[#F3E9D2] sm:gap-2.5 sm:pr-2"
          >
            <img
              src={ASSETS_PATHS.logo}
              alt={`Logo ${storeSettings.nama}`}
              className="h-8 w-8 shrink-0 object-contain"
            />
            <span className="truncate text-sm font-bold tracking-tight text-[#FFFDF7] sm:text-base">
              <span className="sm:hidden">{shortBrand}</span>
              <span className="hidden sm:inline">{storeSettings.nama}</span>
            </span>
          </a>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-6 lg:flex"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium whitespace-nowrap text-[#F3E9D2]/78 transition-colors duration-200 hover:text-[#FFFDF7]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <LanguageSwitcher />

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCartDrawer();
              }}
              className={`btn-press inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold sm:gap-2 sm:px-4 sm:text-sm ${
                cartCount > 0
                  ? 'bg-[#4C6B32] text-[#FFFDF7] hover:bg-[#3D5727]'
                  : 'border border-[#F3E9D2]/25 bg-transparent text-[#F3E9D2] hover:bg-[#F3E9D2]/10'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.nav.order}</span>
              <span
                aria-label={`${cartCount}`}
                className="tabular-nums text-xs opacity-90"
              >
                ({cartCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? t.nav.closeNav : t.nav.openNav}
              className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F3E9D2]/25 text-[#F3E9D2] lg:hidden"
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
              className={`overflow-hidden border-t border-[#F3E9D2]/12 lg:hidden ${
                scrolled ? 'rounded-b-3xl' : ''
              }`}
            >
              <ul className="flex flex-col gap-1 px-4 py-3">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block rounded-xl px-3 py-2 text-sm font-medium text-[#F3E9D2]/85 transition-colors hover:bg-[#F3E9D2]/10 hover:text-[#FFFDF7]"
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
