import { motion } from 'motion/react'

/** A sheet of receipt paper over the whole screen. With `onDone` it rolls up and calls back. */
export function RollCover({ onDone }: { onDone?: () => void }) {
  return (
    <motion.div
      data-theme="light"
      className="fixed inset-0 z-50 grid place-items-center bg-canary text-ink"
      initial={{ y: '0%' }}
      // Past -100% so the roll along the bottom edge leaves the screen too.
      animate={{ y: onDone ? '-115%' : '0%' }}
      transition={{ duration: 0.9, delay: 0.45, ease: [0.77, 0, 0.175, 1] }}
      onAnimationComplete={onDone}
    >
      <p role="status" className="px-6 text-center font-display text-3xl font-bold sm:text-5xl">Opening your workspace</p>
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 top-full h-16 origin-top rounded-b-[2rem] bg-linear-to-b from-canary-deep via-[#fff3c9] to-[#d9b13e] shadow-[0_24px_40px_-8px_rgb(7_35_28/0.5)]"
        initial={{ scaleY: 0.2 }}
        animate={{ scaleY: onDone ? 1 : 0.2 }}
        transition={{ duration: 0.9, delay: 0.45, ease: [0.77, 0, 0.175, 1] }}
      />
    </motion.div>
  )
}
