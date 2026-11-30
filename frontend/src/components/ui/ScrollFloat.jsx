import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const MOTION_TAGS = {
  div: motion.div,
  section: motion.section,
  article: motion.article,
  header: motion.header,
  footer: motion.footer,
  li: motion.li,
  aside: motion.aside,
};

// Smooth upward entrance curve from taste-skill motion tokens (no bounce or overshoot).
const FLOAT_EASE = [0.22, 1, 0.36, 1];

export default function ScrollFloat({
  children,
  className = '',
  as = 'div',
  delay = 0,
  yOffset = 28,
  duration = 0.62,
  ready = true,
  threshold = 0.06,
  replayOnScrollDown = true,
}) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(
    () => typeof window !== 'undefined' && typeof IntersectionObserver === 'undefined'
  );

  useEffect(() => {
    if (prefersReducedMotion || !ready) {
      return undefined;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          return;
        }

        // Reset only when the element leaves below the bottom viewport edge so scrolling up never flickers.
        if (replayOnScrollDown && entry.boundingClientRect.top >= window.innerHeight - 12) {
          setIsVisible(false);
        }
      },
      {
        threshold,
        rootMargin: '0px 0px -12px 0px',
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [prefersReducedMotion, ready, threshold, replayOnScrollDown]);

  const Component = MOTION_TAGS[as] || motion.div;

  if (prefersReducedMotion) {
    return (
      <Component ref={ref} className={className}>
        {children}
      </Component>
    );
  }

  return (
    <Component
      ref={ref}
      initial={{ opacity: 0, y: yOffset }}
      animate={isVisible && ready ? { opacity: 1, y: 0 } : { opacity: 0, y: yOffset }}
      transition={
        isVisible && ready
          ? { duration, delay, ease: FLOAT_EASE }
          : { duration: 0 }
      }
      className={className}
    >
      {children}
    </Component>
  );
}
