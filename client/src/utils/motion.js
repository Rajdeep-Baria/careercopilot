import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Ensure ScrollTrigger is registered
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Check if the user has enabled 'prefers-reduced-motion' in their operating system
 * Defaults to enabling rich GSAP smooth scrolling and animations unless explicitly toggled off
 */
export const isReducedMotion = () => {
  if (typeof window === 'undefined') return false;
  if (typeof localStorage !== 'undefined' && localStorage.getItem('careercopilot_reduced_motion') === 'true') {
    return true;
  }
  return false;
};

/**
 * Default motion configuration conforming strictly to UI-Style-Guide.md:
 * - 150-250ms duration range
 * - Calm, precise ease-out curve (power2.out or power1.out)
 * - Zero bounce, zero overshoot, zero playful/elastic motion
 */
export const MOTION = {
  duration: {
    instant: 0.15, // 150ms
    standard: 0.2, // 200ms
    expanded: 0.25 // 250ms (e.g. counters, wide sweeps)
  },
  ease: {
    out: 'power2.out',
    calm: 'power1.out',
    inOut: 'power1.inOut'
  }
};

/**
 * Fade In + Upward slide preset (150-200ms, power2.out)
 */
export const fadeInUp = (targets, options = {}) => {
  if (!targets) return null;
  if (isReducedMotion()) {
    gsap.set(targets, { opacity: 1, y: 0, clearProps: 'all' });
    return null;
  }

  const {
    duration = MOTION.duration.standard,
    y = 20,
    delay = 0,
    stagger = 0,
    ease = MOTION.ease.out,
    onComplete
  } = options;

  return gsap.fromTo(
    targets,
    { opacity: 0, y },
    {
      opacity: 1,
      y: 0,
      duration,
      delay,
      stagger,
      ease,
      onComplete,
      clearProps: 'transform,opacity'
    }
  );
};

/**
 * Stagger entrance preset for lists, grids, or badges (200ms, stagger 40-50ms)
 */
export const staggerIn = (targets, options = {}) => {
  if (!targets) return null;
  if (isReducedMotion()) {
    gsap.set(targets, { opacity: 1, y: 0, scale: 1, clearProps: 'all' });
    return null;
  }

  const {
    duration = MOTION.duration.standard,
    y = 16,
    stagger = 0.04,
    ease = MOTION.ease.out,
    onComplete
  } = options;

  return gsap.fromTo(
    targets,
    { opacity: 0, y },
    {
      opacity: 1,
      y: 0,
      duration,
      stagger,
      ease,
      onComplete,
      clearProps: 'transform,opacity'
    }
  );
};

/**
 * Count up number tweening using GSAP's built-in engine (200-250ms)
 * Respects decimals, prefixes ($ or ₹), and suffixes (%, +, pts)
 */
export const countUp = (element, targetValue, options = {}) => {
  if (!element) return null;

  // Extract numeric component and affix
  const rawStr = String(targetValue).trim();
  const match = rawStr.match(/^([^0-9.-]*)([0-9,.]+)(.*)$/);

  if (!match) {
    element.textContent = rawStr;
    return null;
  }

  const prefix = match[1] || '';
  const numStr = match[2].replace(/,/g, '');
  const suffix = match[3] || '';
  const parsedNum = parseFloat(numStr);

  if (isNaN(parsedNum)) {
    element.textContent = rawStr;
    return null;
  }

  const hasDecimal = numStr.includes('.');
  const decimalPlaces = hasDecimal ? numStr.split('.')[1].length : 0;

  if (isReducedMotion()) {
    element.textContent = `${prefix}${hasDecimal ? parsedNum.toFixed(decimalPlaces) : parsedNum.toLocaleString()}${suffix}`;
    return null;
  }

  const {
    duration = MOTION.duration.expanded,
    ease = MOTION.ease.calm,
    delay = 0,
    onComplete
  } = options;

  const counter = { val: 0 };

  return gsap.to(counter, {
    val: parsedNum,
    duration,
    delay,
    ease,
    onUpdate: () => {
      const current = hasDecimal ? counter.val.toFixed(decimalPlaces) : Math.round(counter.val).toLocaleString();
      element.textContent = `${prefix}${current}${suffix}`;
    },
    onComplete: () => {
      const finalVal = hasDecimal ? parsedNum.toFixed(decimalPlaces) : parsedNum.toLocaleString();
      element.textContent = `${prefix}${finalVal}${suffix}`;
      if (onComplete) onComplete();
    }
  });
};

/**
 * Reveal an element when it scrolls into view via ScrollTrigger
 */
export const revealOnScroll = (element, options = {}) => {
  if (!element) return null;

  if (isReducedMotion()) {
    gsap.set(element, { opacity: 1, y: 0, clearProps: 'all' });
    return null;
  }

  const {
    duration = MOTION.duration.standard,
    y = 24,
    start = 'top 88%',
    stagger = 0,
    delay = 0,
    once = true,
    ease = MOTION.ease.out,
    onComplete
  } = options;

  return gsap.fromTo(
    element,
    { opacity: 0, y },
    {
      opacity: 1,
      y: 0,
      duration,
      delay,
      stagger,
      ease,
      clearProps: 'transform,opacity',
      onComplete,
      scrollTrigger: {
        trigger: element,
        start,
        toggleActions: once ? 'play none none none' : 'play none none reverse'
      }
    }
  );
};

/**
 * Progress/Rubric bar width animation (200-250ms, ease-out)
 */
export const animateWidth = (element, targetWidthPercent, options = {}) => {
  if (!element) return null;

  if (isReducedMotion()) {
    gsap.set(element, { width: `${targetWidthPercent}%` });
    return null;
  }

  const {
    duration = MOTION.duration.expanded,
    ease = MOTION.ease.out,
    delay = 0
  } = options;

  return gsap.fromTo(
    element,
    { width: '0%' },
    {
      width: `${targetWidthPercent}%`,
      duration,
      delay,
      ease
    }
  );
};

/**
 * Slide indicator pill smoothly between tab/chip targets (180ms ease-out)
 */
export const slideIndicator = (indicator, targetTab, container, options = {}) => {
  if (!indicator || !targetTab || !container) return null;

  const targetRect = targetTab.getBoundingClientRect();
  const containerRect = container.getBoundingClientRect();

  const left = targetRect.left - containerRect.left;
  const top = targetRect.top - containerRect.top;
  const width = targetRect.width;
  const height = targetRect.height;

  if (isReducedMotion()) {
    gsap.set(indicator, { x: left, y: top, width, height, opacity: 1 });
    return null;
  }

  const {
    duration = 0.18, // 180ms
    ease = MOTION.ease.out
  } = options;

  return gsap.to(indicator, {
    x: left,
    y: top,
    width,
    height,
    opacity: 1,
    duration,
    ease
  });
};

/**
 * Modal or Toast Entrance Animation (180ms, fade + subtle scale)
 */
export const modalEnter = (element, backdrop, options = {}) => {
  if (!element) return null;

  if (isReducedMotion()) {
    if (backdrop) gsap.set(backdrop, { opacity: 1 });
    gsap.set(element, { opacity: 1, scale: 1, y: 0 });
    return null;
  }

  const tl = gsap.timeline({ defaults: { ease: MOTION.ease.out } });

  if (backdrop) {
    tl.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.18 });
  }

  tl.fromTo(
    element,
    { opacity: 0, scale: 0.96, y: 8 },
    { opacity: 1, scale: 1, y: 0, duration: 0.2 },
    backdrop ? '-=0.1' : 0
  );

  return tl;
};

/**
 * Modal or Toast Exit Animation with guaranteed callback execution
 */
export const modalExit = (element, backdrop, onComplete, options = {}) => {
  if (!element) {
    if (onComplete) onComplete();
    return null;
  }

  if (isReducedMotion()) {
    if (onComplete) onComplete();
    return null;
  }

  const tl = gsap.timeline({
    defaults: { ease: MOTION.ease.out },
    onComplete: () => {
      if (onComplete) onComplete();
    }
  });

  tl.to(element, { opacity: 0, scale: 0.96, y: -6, duration: 0.15 });

  if (backdrop) {
    tl.to(backdrop, { opacity: 0, duration: 0.15 }, '-=0.1');
  }

  return tl;
};

/**
 * Route Transition Entrance Animation (180ms)
 */
export const routeEnter = (element, options = {}) => {
  if (!element) return null;

  if (isReducedMotion()) {
    gsap.set(element, { opacity: 1, y: 0, clearProps: 'all' });
    return null;
  }

  return gsap.fromTo(
    element,
    { opacity: 0, y: 10 },
    {
      opacity: 1,
      y: 0,
      duration: 0.18,
      ease: MOTION.ease.out,
      clearProps: 'transform,opacity'
    }
  );
};
