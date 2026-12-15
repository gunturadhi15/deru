import { Menu, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { ASSETS_PATHS, STORE_INFO } from '../data/deruData';
import { SPRING_SNAPPY } from '../utils/motionTokens';
import { ScrollProgressBar } from './MotionPrimitives';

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

  return (
    <header className="sticky top-0 z-40 border-b border-[#F3E9D2]/12 bg-[#1F2B18]/92 text-[#F3E9D2] backdrop-blur-md">
      <ScrollProgressBar />

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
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
            className="h-9 w-9 shrink-0 object-contain drop-shadow-xs"
          />
          <span className="truncate text-base font-bold tracking-tight text-[#FFFDF7] sm:text-lg">
            <span className="sm:hidden">{STORE_INFO.shortName}</span>
            <span className="hidden sm:inline">{STORE_INFO.name}</span>
          </span>
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-6 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#F3E9D2]/80 transition-colors duration-150 hover:text-[#FFFDF7]"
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
            className="btn-press inline-flex items-center gap-1.5 rounded-full bg-[#4C6B32] px-3.5 py-2 text-xs font-semibold text-[#FFFDF7] shadow-xs hover:bg-[#3F5929] sm:px-4 sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Pesanan</span>
            <motion.span
              key={cartCount}
              initial={{ scale: 0.78 }}
              animate={{ scale: 1 }}
              transition={SPRING_SNAPPY}
              aria-label={`${cartCount} item di pesanan`}
              className="tabular-nums inline-flex min-w-5 items-center justify-center rounded-full bg-[#F3E9D2] px-1.5 py-0.5 text-xs font-bold text-[#1F2B18]"
            >
              {cartCount}
            </motion.span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="btn-press inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F3E9D2]/20 bg-[#F3E9D2]/10 text-[#F3E9D2] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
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
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            className="overflow-hidden border-t border-[#F3E9D2]/12 bg-[#172011] md:hidden"
          >
            <ul className="flex flex-col gap-1 px-4 py-3">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-2xl px-3.5 py-2.5 text-sm font-medium text-[#F3E9D2] hover:bg-[#F3E9D2]/10"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
