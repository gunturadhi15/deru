import { Check } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from 'motion/react';
import { useEffect, useState } from 'react';
import { STORE_INFO } from '../data/deruData';
import { formatRupiah } from '../utils/formatters';
import { SPRING_SNAPPY } from '../utils/motionTokens';

/**
 * Garis progres gulir halus di bagian paling atas viewport.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[3px] origin-left bg-gradient-to-r from-[#4C6B32] via-[#8BAE66] to-[#F3E9D2]"
    />
  );
}

/**
 * Angka Rupiah yang berinterpolasi halus ketika nilainya berubah.
 */
export function AnimatedRupiah({
  value,
  className = '',
}: {
  value: number;
  className?: string;
}) {
  const spring = useSpring(value, { duration: 360, bounce: 0 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  useMotionValueEvent(spring, 'change', (latest) => {
    setDisplay(Math.round(latest));
  });

  return <span className={`tabular-nums ${className}`}>{formatRupiah(display)}</span>;
}

const MARQUEE_ITEMS = [
  STORE_INFO.name,
  'Matcha, Coffee, and Joy',
  STORE_INFO.hoursLabel,
  'Denpasar Timur, Bali',
  'Matcha Series',
  'Manual Brew Slow Bar',
  'Pistachio Series',
  'Authentic Thai Tea',
];

/**
 * Pita ticker faktual antara Hero dan Menu untuk ritme visual modern.
 */
export function BrandMarqueeStrip() {
  return (
    <div
      aria-hidden="true"
      className="marquee-wrap overflow-hidden border-y border-[#24301F]/10 bg-[#F3E9D2] py-2.5 text-xs font-semibold text-[#24301F]"
    >
      <div className="marquee-track gap-6">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center gap-6 pr-6">
            {MARQUEE_ITEMS.map((label, idx) => (
              <span
                key={`${dup}-${idx}`}
                className="inline-flex items-center gap-6 whitespace-nowrap"
              >
                <span>{label}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#4C6B32]" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Notifikasi toast singkat saat item ditambah ke keranjang atau teks disalin.
 */
export function ToastNotice({ message }: { message: string | null }) {
  return (
    <AnimatePresence>
      {message ? (
        <motion.div
          key={message}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.96 }}
          transition={SPRING_SNAPPY}
          className="pointer-events-none fixed top-20 left-1/2 z-50 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border border-[#F3E9D2]/20 bg-[#1F2B18] px-4 py-2 text-xs font-semibold text-[#FFFDF7] shadow-lg"
        >
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#4C6B32] text-[#FFFDF7]">
            <Check className="h-3 w-3" aria-hidden="true" />
          </span>
          <span className="truncate">{message}</span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
