import { ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SPRING_SNAPPY } from '../utils/motionTokens';
import { AnimatedRupiah } from './MotionPrimitives';

interface FloatingCartBarProps {
  cartCount: number;
  totalAmount: number;
  onOpenDrawer: () => void;
}

export function FloatingCartBar({
  cartCount,
  totalAmount,
  onOpenDrawer,
}: FloatingCartBarProps) {
  return (
    <AnimatePresence>
      {cartCount > 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.96 }}
          transition={SPRING_SNAPPY}
          className="pointer-events-none fixed right-0 bottom-4 left-0 z-40 flex justify-center px-4"
        >
          <button
            type="button"
            onClick={onOpenDrawer}
            className="btn-press pointer-events-auto flex w-full max-w-md items-center justify-between gap-3 rounded-full border border-[#F3E9D2]/20 bg-[#1F2B18] p-2 pl-4 text-[#FFFDF7] shadow-2xl hover:bg-[#28371F]"
          >
            <div className="flex items-center gap-2.5 text-left">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4C6B32] text-[#FFFDF7]">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="tabular-nums text-xs font-bold text-[#FFFDF7]">
                  {cartCount} minuman dipilih
                </p>
                <AnimatedRupiah
                  value={totalAmount}
                  className="text-xs font-semibold text-[#F3E9D2]"
                />
              </div>
            </div>

            <span className="rounded-full bg-[#4C6B32] px-4 py-2 text-xs font-semibold text-[#FFFDF7]">
              Buka Keranjang
            </span>
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
