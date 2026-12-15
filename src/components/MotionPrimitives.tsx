import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { EASE_EDITORIAL } from '../utils/motionTokens';

/**
 * Reveal halus bergaya editorial untuk judul & blok konten saat memasuki layar.
 */
export function EditorialReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.65, ease: EASE_EDITORIAL, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
