import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { Flip } from 'gsap/Flip';
import { isReducedMotion } from '../../utils/motion';

// Register all GSAP plugins once at app root
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, ScrollSmoother, Flip);
  window.gsap = gsap;
  window.ScrollTrigger = ScrollTrigger;
  window.ScrollSmoother = ScrollSmoother;
}

export const SmoothScrollContext = createContext({
  smoother: null,
  scrollTo: () => {}
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({ children }) {
  const [smootherInstance, setSmootherInstance] = useState(null);
  const location = useLocation();
  const wrapperRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    let smoother = null;
    const reducedMotion = isReducedMotion();

    try {
      if (!reducedMotion && typeof window !== 'undefined') {
        // Initialize ScrollSmoother with responsive, buttery smooth momentum
        smoother = ScrollSmoother.create({
          wrapper: '#smooth-wrapper',
          content: '#smooth-content',
          smooth: 0.65, // Crisp, instantaneous response without heavy inertia drag
          effects: true,
          smoothTouch: 0.1, // Crisp response on touch devices
          normalizeScroll: false, // Prevent wheel event hijacking to eliminate desktop lag
          ignoreMobileResize: true
        });

        setSmootherInstance(smoother);
        window.smoother = smoother;

        // Immediately sync all ScrollTrigger coordinates with the smoother
        ScrollTrigger.refresh();
      }
    } catch (err) {
      console.warn('ScrollSmoother initialization fallback to native scroll:', err);
    }

    // Handle in-page hash links (#features, #how-it-works, #faq, #ticket-form)
    const handleAnchorClick = (e) => {
      const anchor = e.target.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (href && href.startsWith('#') && href.length > 1) {
        const targetElement = document.querySelector(href);
        if (targetElement) {
          e.preventDefault();
          if (smoother && !isReducedMotion()) {
            smoother.scrollTo(targetElement, true, 'top 80px');
          } else {
            targetElement.scrollIntoView({ behavior: 'smooth' });
          }
        }
      }
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      if (smoother) {
        smoother.kill();
      }
      if (typeof window !== 'undefined') {
        delete window.smoother;
      }
    };
  }, []);

  // Handle route changes: scroll to top and refresh ScrollTrigger calculations
  useEffect(() => {
    if (smootherInstance && !isReducedMotion()) {
      if (!location.hash) {
        smootherInstance.scrollTo(0, false);
      }
      const timer = setTimeout(() => {
        ScrollTrigger.refresh();
      }, 120);
      return () => clearTimeout(timer);
    } else {
      if (!location.hash) {
        window.scrollTo(0, 0);
      }
      const timer = setTimeout(() => {
        ScrollTrigger.refresh();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [location.pathname, location.hash, smootherInstance]);

  // Programmatic scroll helper
  const scrollTo = (target, options = {}) => {
    const reduced = isReducedMotion();
    if (smootherInstance && !reduced) {
      smootherInstance.scrollTo(target, options.smooth ?? true, options.position ?? 'top 80px');
    } else {
      const el = typeof target === 'string' ? document.querySelector(target) : target;
      if (el) {
        el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      } else if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
      }
    }
  };

  return (
    <SmoothScrollContext.Provider value={{ smoother: smootherInstance, scrollTo }}>
      <div id="smooth-wrapper" ref={wrapperRef}>
        <div id="smooth-content" ref={contentRef}>
          {children}
        </div>
      </div>
    </SmoothScrollContext.Provider>
  );
}

export default SmoothScrollProvider;
