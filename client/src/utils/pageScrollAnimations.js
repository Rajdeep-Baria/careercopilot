import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { countUp, isReducedMotion } from './motion';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Universal Page Scroll & Entrance Animation Engine
 * Automatically attaches buttery smooth GSAP scroll-triggered animations
 * to cards, graphs, progress bars, buttons, and badges within any container or page.
 * 
 * Guarantees animations replay on EVERY scroll (both forward and reverse directions)
 * using bidirectional `ScrollTrigger.batch` and `toggleActions: 'play reverse play reverse'`.
 *
 * Automatically detects dynamically loaded content via a MutationObserver.
 *
 * @param {HTMLElement|string} container - The DOM node or selector to scope animations
 * @returns {() => void} Cleanup function to disconnect observers and revert GSAP instances
 */
export function initPageScrollAnimations(container) {
  if (typeof window === 'undefined' || !container) return () => {};

  const targetEl = typeof container === 'string' ? document.querySelector(container) : container;
  if (!targetEl) return () => {};

  if (isReducedMotion()) {
    // Immediate clean display for accessibility
    const allAnimatable = targetEl.querySelectorAll(
      '.anim-card, .anim-graph, .anim-badge, .anim-btn, .anim-section, [data-animate]'
    );
    gsap.set(allAnimatable, { opacity: 1, y: 0, scale: 1, clearProps: 'all' });
    return () => {};
  }

  let mutationObserver = null;
  let debounceTimeout = null;

  const ctx = gsap.context(() => {
    function scanAndAnimate() {
      // 1. Section & Page Header Entrances
      const rawHeaders = targetEl.querySelectorAll(
        '.page-header, .section-header, h1, .anim-header, [data-animate="header"]'
      );
      const headers = Array.from(rawHeaders).filter((h) => !h.hasAttribute('data-scroll-animated'));
      if (headers.length > 0) {
        headers.forEach((h) => h.setAttribute('data-scroll-animated', 'true'));
        ScrollTrigger.batch(headers, {
          start: 'top 94%',
          end: 'bottom 6%',
          onEnter: (batch) =>
            gsap.fromTo(
              batch,
              { opacity: 0, y: 22 },
              {
                opacity: 1,
                y: 0,
                duration: 0.45,
                stagger: 0.08,
                ease: 'power2.out',
                overwrite: 'auto',
                clearProps: 'transform,opacity'
              }
            ),
          onLeave: (batch) =>
            gsap.to(batch, {
              opacity: 0,
              y: -18,
              duration: 0.25,
              ease: 'power2.in',
              overwrite: 'auto'
            }),
          onEnterBack: (batch) =>
            gsap.fromTo(
              batch,
              { opacity: 0, y: -18 },
              {
                opacity: 1,
                y: 0,
                duration: 0.4,
                stagger: 0.06,
                ease: 'power2.out',
                overwrite: 'auto',
                clearProps: 'transform,opacity'
              }
            ),
          onLeaveBack: (batch) =>
            gsap.to(batch, {
              opacity: 0,
              y: 22,
              duration: 0.25,
              ease: 'power2.in',
              overwrite: 'auto'
            })
        });
      }

      // 2. Metric Cards, Bento Cards, and Standard Container Cards
      const rawCards = targetEl.querySelectorAll(
        '.anim-card, [data-animate="card"], .pricing-tier-card, .feature-problem-card, .bento-metric-card, .kpi-card, .stat-card, section > .bg-surface-light, .grid > .bg-surface-light, .grid > .bg-surface-container-lowest, .grid > .bg-surface-dark, .grid > div[class*="rounded-2xl"], .grid > div[class*="rounded-3xl"]'
      );
      const cards = Array.from(rawCards).filter((card) => {
        if (card.hasAttribute('data-scroll-animated')) return false;
        // Filter out deeply nested children so only parent cards animate
        const parentCard = card.parentElement?.closest(
          '.anim-card, [data-animate="card"], .pricing-tier-card, .feature-problem-card, .bento-metric-card, .kpi-card, .stat-card, section > .bg-surface-light, .grid > .bg-surface-light, .grid > .bg-surface-container-lowest, .grid > .bg-surface-dark'
        );
        return !parentCard || parentCard === card;
      });

      if (cards.length > 0) {
        cards.forEach((c) => c.setAttribute('data-scroll-animated', 'true'));
        ScrollTrigger.batch(cards, {
          start: 'top 92%',
          end: 'bottom 8%',
          onEnter: (batch) =>
            gsap.fromTo(
              batch,
              { opacity: 0, y: 30, scale: 0.98 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.45,
                stagger: 0.08,
                ease: 'power2.out',
                overwrite: 'auto',
                clearProps: 'transform,opacity'
              }
            ),
          onLeave: (batch) =>
            gsap.to(batch, {
              opacity: 0,
              y: -24,
              scale: 0.98,
              duration: 0.3,
              ease: 'power2.in',
              overwrite: 'auto'
            }),
          onEnterBack: (batch) =>
            gsap.fromTo(
              batch,
              { opacity: 0, y: -24, scale: 0.98 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.42,
                stagger: 0.06,
                ease: 'power2.out',
                overwrite: 'auto',
                clearProps: 'transform,opacity'
              }
            ),
          onLeaveBack: (batch) =>
            gsap.to(batch, {
              opacity: 0,
              y: 30,
              scale: 0.98,
              duration: 0.3,
              ease: 'power2.in',
              overwrite: 'auto'
            })
        });
      }

      // 3. Graphs, Progress Bars, and Target Metrics (Expand on every scroll)
      const graphBars = targetEl.querySelectorAll(
        '.anim-graph, [data-animate="graph"], .progress-bar-fill, .metric-bar, .vector-fit-bar, .ats-standard-bar, .ats-target-bar, div[class*="bg-hero-mint"][style*="width"], div[class*="bg-primary"][style*="width"]'
      );
      graphBars.forEach((bar) => {
        if (bar.hasAttribute('data-scroll-animated')) return;
        const targetWidth = bar.getAttribute('data-target-width') || bar.style.width || bar.getAttribute('data-width');
        if (targetWidth && targetWidth !== '0%') {
          bar.setAttribute('data-target-width', targetWidth);
          bar.setAttribute('data-scroll-animated', 'true');
          gsap.fromTo(
            bar,
            { width: '0%' },
            {
              width: targetWidth,
              duration: 1.1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: bar,
                start: 'top 92%',
                end: 'bottom 8%',
                toggleActions: 'play reverse play reverse'
              }
            }
          );
        }
      });

      // 4. Circular SVG Gauges
      const circularGauges = targetEl.querySelectorAll('svg path[stroke-dasharray], svg circle[stroke-dasharray]');
      circularGauges.forEach((gauge) => {
        if (gauge.hasAttribute('data-scroll-animated')) return;
        const dashArray = gauge.getAttribute('stroke-dasharray');
        if (dashArray) {
          gauge.setAttribute('data-scroll-animated', 'true');
          gsap.fromTo(
            gauge,
            { strokeDashoffset: 100 },
            {
              strokeDashoffset: 0,
              duration: 1.2,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: gauge,
                start: 'top 90%',
                end: 'bottom 10%',
                toggleActions: 'play reverse play reverse'
              }
            }
          );
        }
      });

      // 5. Keyword Badges, Tags, and Status Pills (Micro-pop on every scroll)
      const rawBadges = targetEl.querySelectorAll(
        '.anim-badge, [data-animate="badge"], .keyword-badge, .skill-pill, .status-pill, .opportunity-badge, .auth-skill-badge, .font-label-pill.rounded-full'
      );
      const badges = Array.from(rawBadges).filter((b) => !b.hasAttribute('data-scroll-animated'));
      if (badges.length > 0) {
        badges.forEach((b) => b.setAttribute('data-scroll-animated', 'true'));
        ScrollTrigger.batch(badges, {
          start: 'top 90%',
          end: 'bottom 10%',
          onEnter: (batch) =>
            gsap.fromTo(
              batch,
              { opacity: 0, scale: 0.75, y: 12 },
              {
                opacity: 1,
                scale: 1,
                y: 0,
                duration: 0.35,
                stagger: 0.04,
                ease: 'back.out(1.8)',
                overwrite: 'auto'
              }
            ),
          onLeave: (batch) =>
            gsap.to(batch, {
              opacity: 0,
              scale: 0.8,
              y: -10,
              duration: 0.22,
              ease: 'power2.in',
              overwrite: 'auto'
            }),
          onEnterBack: (batch) =>
            gsap.fromTo(
              batch,
              { opacity: 0, scale: 0.8, y: -10 },
              {
                opacity: 1,
                scale: 1,
                y: 0,
                duration: 0.35,
                stagger: 0.04,
                ease: 'back.out(1.8)',
                overwrite: 'auto'
              }
            ),
          onLeaveBack: (batch) =>
            gsap.to(batch, {
              opacity: 0,
              scale: 0.75,
              y: 12,
              duration: 0.22,
              ease: 'power2.in',
              overwrite: 'auto'
            })
        });
      }

      // 6. Action Buttons (Elevate & pop on every scroll)
      const rawButtons = targetEl.querySelectorAll(
        '.anim-btn, [data-animate="btn"], .pricing-btn, .cta-banner-btn, .action-btn-primary, button.bg-hero-mint, button.bg-surface-dark'
      );
      const buttons = Array.from(rawButtons).filter((btn) => !btn.hasAttribute('data-scroll-animated'));
      if (buttons.length > 0) {
        buttons.forEach((btn) => btn.setAttribute('data-scroll-animated', 'true'));
        ScrollTrigger.batch(buttons, {
          start: 'top 92%',
          end: 'bottom 8%',
          onEnter: (batch) =>
            gsap.fromTo(
              batch,
              { opacity: 0, scale: 0.94, y: 10 },
              {
                opacity: 1,
                scale: 1,
                y: 0,
                duration: 0.38,
                stagger: 0.05,
                ease: 'power2.out',
                overwrite: 'auto'
              }
            ),
          onLeave: (batch) =>
            gsap.to(batch, {
              opacity: 0,
              scale: 0.94,
              y: -8,
              duration: 0.22,
              ease: 'power2.in',
              overwrite: 'auto'
            }),
          onEnterBack: (batch) =>
            gsap.fromTo(
              batch,
              { opacity: 0, scale: 0.94, y: -8 },
              {
                opacity: 1,
                scale: 1,
                y: 0,
                duration: 0.38,
                stagger: 0.05,
                ease: 'power2.out',
                overwrite: 'auto'
              }
            ),
          onLeaveBack: (batch) =>
            gsap.to(batch, {
              opacity: 0,
              scale: 0.94,
              y: 10,
              duration: 0.22,
              ease: 'power2.in',
              overwrite: 'auto'
            })
        });
      }

      // 7. Dynamic Number Counters (Roll up on enter down & enter up)
      const rawCounters = targetEl.querySelectorAll('.stat-counter, [data-counter]');
      rawCounters.forEach((counter) => {
        if (counter.hasAttribute('data-scroll-animated')) return;
        counter.setAttribute('data-scroll-animated', 'true');
        const val = counter.getAttribute('data-value') || counter.textContent;
        const suffix = counter.getAttribute('data-suffix') || '';
        const prefix = counter.getAttribute('data-prefix') || '';

        const runCount = () => {
          countUp(counter, `${prefix}${val}${suffix}`, { duration: 1.0, ease: 'power2.out' });
        };

        ScrollTrigger.create({
          trigger: counter,
          start: 'top 90%',
          end: 'bottom 10%',
          onEnter: runCount,
          onEnterBack: runCount
        });
      });

      // 8. General Content Blocks / List Items / FAQ Accordion Items
      const rawListItems = targetEl.querySelectorAll(
        '.anim-item, [data-animate="item"], .faq-accordion-item, .table-row-anim'
      );
      const listItems = Array.from(rawListItems).filter((item) => !item.hasAttribute('data-scroll-animated'));
      if (listItems.length > 0) {
        listItems.forEach((item) => item.setAttribute('data-scroll-animated', 'true'));
        ScrollTrigger.batch(listItems, {
          start: 'top 92%',
          end: 'bottom 8%',
          onEnter: (batch) =>
            gsap.fromTo(
              batch,
              { opacity: 0, y: 18 },
              {
                opacity: 1,
                y: 0,
                duration: 0.35,
                stagger: 0.04,
                ease: 'power2.out',
                overwrite: 'auto',
                clearProps: 'transform,opacity'
              }
            ),
          onLeave: (batch) =>
            gsap.to(batch, {
              opacity: 0,
              y: -14,
              duration: 0.22,
              ease: 'power2.in',
              overwrite: 'auto'
            }),
          onEnterBack: (batch) =>
            gsap.fromTo(
              batch,
              { opacity: 0, y: -14 },
              {
                opacity: 1,
                y: 0,
                duration: 0.35,
                stagger: 0.04,
                ease: 'power2.out',
                overwrite: 'auto',
                clearProps: 'transform,opacity'
              }
            ),
          onLeaveBack: (batch) =>
            gsap.to(batch, {
              opacity: 0,
              y: 18,
              duration: 0.22,
              ease: 'power2.in',
              overwrite: 'auto'
            })
        });
      }

      ScrollTrigger.refresh();
    }

    // Initial pass
    scanAndAnimate();

    // Observe asynchronous content additions (e.g. after API fetch finishes)
    mutationObserver = new MutationObserver(() => {
      clearTimeout(debounceTimeout);
      debounceTimeout = setTimeout(() => {
        scanAndAnimate();
      }, 100);
    });

    mutationObserver.observe(targetEl, {
      childList: true,
      subtree: true
    });
  }, targetEl);

  return () => {
    if (mutationObserver) {
      mutationObserver.disconnect();
    }
    clearTimeout(debounceTimeout);
    ctx.revert();
  };
}
