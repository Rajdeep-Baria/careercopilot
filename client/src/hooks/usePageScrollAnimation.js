import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { initPageScrollAnimations } from '../utils/pageScrollAnimations';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Hook to automatically bind GSAP scroll and entrance animations to any page container.
 * Recalculates on route changes and component updates.
 *
 * @returns {React.RefObject<HTMLDivElement>} ref to attach to the page's outermost container
 */
export function usePageScrollAnimation() {
  const containerRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    if (!containerRef.current) return;
    let cleanupFn = null;

    // Slight delay to ensure dynamic child data/DOM elements have rendered
    const timer = setTimeout(() => {
      if (containerRef.current) {
        cleanupFn = initPageScrollAnimations(containerRef.current);
      }
    }, 60);

    return () => {
      clearTimeout(timer);
      if (typeof cleanupFn === 'function') {
        cleanupFn();
      }
    };
  }, [location.pathname, location.search]);

  return containerRef;
}

export default usePageScrollAnimation;
