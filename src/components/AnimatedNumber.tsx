import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'motion/react';
import { formatSom } from '../utils/format';

interface AnimatedNumberProps {
  value: number;
  withSuffix?: boolean;
  className?: string;
}

export function AnimatedNumber({ value, withSuffix = true, className = '' }: AnimatedNumberProps) {
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = useRef(value);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(value);
      prevValueRef.current = value;
      return;
    }

    const from = prevValueRef.current;
    const to = value;
    if (from === to) {
      setDisplayValue(to);
      return;
    }

    const controls = animate(from, to, {
      duration: 0.42,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
      onComplete: () => {
        setDisplayValue(to);
        prevValueRef.current = to;
      },
    });

    return () => {
      prevValueRef.current = to;
      controls.stop();
    };
  }, [value, shouldReduceMotion]);

  return <span className={`font-num ${className}`}>{formatSom(displayValue, withSuffix)}</span>;
}
