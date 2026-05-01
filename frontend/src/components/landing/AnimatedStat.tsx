import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

const isDigit = (c: string) => /[0-9]/.test(c);

interface AnimatedStatProps {
  display: string;   
  label: string;
  delay?: number;
  className?: string;
}

export function AnimatedStat({ display, label, delay = 0, className = '' }: AnimatedStatProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  const [chars, setChars] = useState<string[]>(
    () => display.split('').map(c => (isDigit(c) ? '0' : c))
  );

  useEffect(() => {
    if (!isInView) return;

    const finalChars = display.split('');
    const timeouts: ReturnType<typeof setTimeout>[] = [];
    const intervals: ReturnType<typeof setInterval>[] = [];

    finalChars.forEach((finalChar, i) => {
      if (!isDigit(finalChar)) return; 

      const startDelay = delay * 1000 + i * 120;
      const totalFlips = 10 + i * 3;
      let count = 0;

      const t = setTimeout(() => {
        const iv = setInterval(() => {
          count++;
          if (count >= totalFlips) {
            // Snap to final digit
            setChars(prev => {
              const next = [...prev];
              next[i] = finalChar;
              return next;
            });
            clearInterval(iv);
          } else {
            // Random digit fly-through
            setChars(prev => {
              const next = [...prev];
              next[i] = String(Math.floor(Math.random() * 10));
              return next;
            });
          }
        }, 55);
        intervals.push(iv);
      }, startDelay);

      timeouts.push(t);
    });

    return () => {
      timeouts.forEach(clearTimeout);
      intervals.forEach(clearInterval);
    };
  }, [isInView, delay, display]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 22 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: 'easeOut' }}
      className={className}
    >
      {/* The flip strip */}
      <div className="flex items-baseline overflow-hidden">
        {chars.map((char, i) => {
          const isFinal = char === display[i];
          return (
            <motion.span
              key={`${i}-${char}`}
              initial={{ y: -18, opacity: 0.25 }}
              animate={{ y: 0, opacity: 1 }}
              transition={
                isFinal
                  ? { duration: 0.22, ease: [0.34, 1.56, 0.64, 1] } 
                  : { duration: 0.05, ease: 'easeOut' }              
              }
              className={[
                'inline-block tabular-nums text-3xl font-extrabold leading-none select-none',
                isDigit(char) && !isFinal ? 'text-primary/40' : 'text-primary',
              ].join(' ')}
            >
              {char}
            </motion.span>
          );
        })}
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : {}}
        transition={{ duration: 0.4, delay: delay + 0.6 }}
        className="text-sm text-muted-foreground mt-1.5"
      >
        {label}
      </motion.p>
    </motion.div>
  );
}
