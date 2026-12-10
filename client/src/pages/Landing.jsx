import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isReducedMotion, countUp, MOTION } from '../utils/motion';

gsap.registerPlugin(ScrollTrigger);

export function Landing() {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [featuresMenuOpen, setFeaturesMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const profileMenuRef = useRef(null);
  const featuresMenuRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const handleLogoClick = (e) => {
    e?.preventDefault?.();
    window.location.replace('/');
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
      if (featuresMenuRef.current && !featuresMenuRef.current.contains(e.target)) {
        setFeaturesMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isReducedMotion()) {
      // Respect prefers-reduced-motion: zero delays or tweens, immediate display
      gsap.set(['.hero-anim-badge', '.hero-anim-title', '.hero-anim-desc', '.hero-anim-cta', '#demo-dashboard', '.bento-metric-card', '.bento-insight-card', '.bento-opportunity-card', '.feature-problem-card', '.workflow-step-node', '.ai-differentiator-card', '.pricing-tier-card', '.cta-banner-card', '.faq-accordion-item', '.pricing-btn', '.cta-banner-btn'], {
        opacity: 1,
        y: 0,
        scale: 1,
        clearProps: 'all'
      });
      document.querySelectorAll('.stat-counter').forEach((el) => {
        const val = el.getAttribute('data-value');
        const suffix = el.getAttribute('data-suffix') || '';
        el.textContent = `${val}${suffix}`;
      });
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Hero Content Staggered Entrance (350-550ms, power2.out)
      const heroTl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        onComplete: () => {
          gsap.set(['.hero-anim-badge', '.hero-anim-title', '.hero-anim-desc', '.hero-anim-cta', '#demo-dashboard'], {
            clearProps: 'transform,opacity'
          });
          ScrollTrigger.refresh();
        }
      });

      heroTl
        .fromTo('.hero-anim-badge', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 })
        .fromTo('.hero-anim-title', { y: 25, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 }, '-=0.2')
        .fromTo('.hero-anim-desc', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, '-=0.25')
        .fromTo('.hero-anim-cta', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.06 }, '-=0.2')
        .fromTo('#demo-dashboard', { y: 35, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55 }, '-=0.2');

      // 2. Bento 4-Card Pods Staggered Reveal on scroll
      gsap.fromTo(
        '.bento-metric-card',
        { y: 24, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '#demo-dashboard',
            start: 'top 85%',
            toggleActions: 'play reverse play reverse'
          },
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }
      );

      // 3. Graph: ATS Pass Threshold Target Bar (width 0% -> 87%)
      gsap.fromTo(
        '.ats-target-bar',
        { width: '0%' },
        {
          scrollTrigger: {
            trigger: '#demo-dashboard',
            start: 'top 80%',
            toggleActions: 'play reverse play reverse'
          },
          width: '87%',
          duration: 1.2,
          ease: 'power2.out'
        }
      );

      // 4. Keyword Gap Badges: Pop-in scale effect
      gsap.fromTo(
        '.keyword-badge',
        { scale: 0.7, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '#demo-dashboard',
            start: 'top 75%',
            toggleActions: 'play reverse play reverse'
          },
          scale: 1,
          opacity: 1,
          duration: 0.4,
          stagger: 0.1,
          ease: 'back.out(1.7)'
        }
      );

      // 5. Mini Pipeline Tracker Status Badges
      gsap.fromTo(
        '.pipeline-tracker-pill',
        { y: 14, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '#demo-dashboard',
            start: 'top 70%',
            toggleActions: 'play reverse play reverse'
          },
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.07,
          ease: 'power2.out'
        }
      );

      // 6. Social Proof / Stat Counters: Count up smoothly on EVERY scroll into view
      const animateCounters = () => {
        document.querySelectorAll('.stat-counter').forEach((el) => {
          const val = el.getAttribute('data-value');
          const suffix = el.getAttribute('data-suffix') || '';
          countUp(el, `${val}${suffix}`, { duration: 1.2, ease: 'power2.out' });
        });
      };

      ScrollTrigger.create({
        trigger: '.social-proof-container',
        start: 'top 85%',
        onEnter: () => animateCounters(),
        onEnterBack: () => animateCounters()
      });

      // 7. Trust Strip Category Badges
      gsap.fromTo(
        '.trust-pill',
        { y: 16, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.social-proof-container',
            start: 'top 80%',
            toggleActions: 'play reverse play reverse'
          },
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.07,
          ease: 'power2.out'
        }
      );

      // 8. Feature Problem Cards Staggered Reveal on every scroll
      gsap.fromTo(
        '.feature-problem-card',
        { y: 35, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '#features',
            start: 'top 80%',
            toggleActions: 'play reverse play reverse'
          },
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }
      );

      // 9. How It Works Pipeline Nodes Staggered Reveal on every scroll
      gsap.fromTo(
        '.workflow-step-node',
        { y: 25, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '#how-it-works',
            start: 'top 80%',
            toggleActions: 'play reverse play reverse'
          },
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }
      );

      // 10. AI Differentiator Section Card Reveal on every scroll
      gsap.fromTo(
        '.ai-differentiator-card',
        { y: 35, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.ai-differentiator-card',
            start: 'top 82%',
            toggleActions: 'play reverse play reverse'
          },
          y: 0,
          opacity: 1,
          duration: 0.55,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }
      );

      // 11. Graph: Vector Fit & Standard ATS Benchmark Bars
      gsap.fromTo(
        '.vector-fit-bar',
        { width: '0%' },
        {
          scrollTrigger: {
            trigger: '.ai-differentiator-card',
            start: 'top 80%',
            toggleActions: 'play reverse play reverse'
          },
          width: '96.8%',
          duration: 1.3,
          ease: 'power2.out'
        }
      );

      gsap.fromTo(
        '.ats-standard-bar',
        { width: '0%' },
        {
          scrollTrigger: {
            trigger: '.ai-differentiator-card',
            start: 'top 80%',
            toggleActions: 'play reverse play reverse'
          },
          width: '54.2%',
          duration: 1.1,
          ease: 'power2.out'
        }
      );

      // 12. Pricing Tier Cards Staggered Elevation on every scroll
      gsap.fromTo(
        '.pricing-tier-card',
        { y: 35, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.pricing-tier-card',
            start: 'top 82%',
            toggleActions: 'play reverse play reverse'
          },
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }
      );

      // 13. CTA Banner Entrance on every scroll
      gsap.fromTo(
        '.cta-banner-card',
        { y: 35, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.cta-banner-card',
            start: 'top 85%',
            toggleActions: 'play reverse play reverse'
          },
          y: 0,
          opacity: 1,
          duration: 0.5,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }
      );

      // 14. Bento Lower Split Grid Cards (Realtime Copilot & Opportunity Preview)
      gsap.fromTo(
        ['.bento-insight-card', '.bento-opportunity-card'],
        { y: 28, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.bento-insight-card',
            start: 'top 85%',
            toggleActions: 'play reverse play reverse'
          },
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.12,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }
      );

      // 15. Skill Pills, Badges & Bento Button: Interactive Pop-in
      gsap.fromTo(
        ['.skill-pill', '.opportunity-badge'],
        { scale: 0.8, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.bento-insight-card',
            start: 'top 80%',
            toggleActions: 'play reverse play reverse'
          },
          scale: 1,
          opacity: 1,
          duration: 0.35,
          stagger: 0.08,
          ease: 'back.out(1.7)'
        }
      );

      // 16. Pricing Action Buttons: Elastic Lift
      gsap.fromTo(
        '.pricing-btn',
        { scale: 0.95, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.pricing-tier-card',
            start: 'top 80%',
            toggleActions: 'play reverse play reverse'
          },
          scale: 1,
          opacity: 1,
          duration: 0.4,
          stagger: 0.08,
          ease: 'power2.out'
        }
      );

      // 17. FAQ Accordion Items: Cascade Entrance
      gsap.fromTo(
        '.faq-accordion-item',
        { y: 22, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '#faq',
            start: 'top 80%',
            toggleActions: 'play reverse play reverse'
          },
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.07,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }
      );

      // 18. CTA Action Button: Pop & Glow Attention
      gsap.fromTo(
        '.cta-banner-btn',
        { scale: 0.9, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.cta-banner-card',
            start: 'top 80%',
            toggleActions: 'play reverse play reverse'
          },
          scale: 1,
          opacity: 1,
          duration: 0.45,
          ease: 'back.out(1.6)'
        }
      );

      // Recalculate ScrollTrigger offsets for smooth scroller
      ScrollTrigger.refresh();
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const headerJSX = (
    <header className="fixed top-0 left-0 right-0 w-full z-50 bg-surface-light/85 backdrop-blur-xl border-b border-border-subtle">
      <div className="h-16 max-w-7xl mx-auto px-margin flex items-center justify-between">
        <div
          onClick={handleLogoClick}
          className="flex items-center gap-space-md cursor-pointer group select-none shrink-0"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleLogoClick(e)}
          aria-label="CareerCopilot Home"
        >
          <div className="w-8 h-8 rounded-xl bg-surface-dark flex items-center justify-center text-hero-mint font-bold text-lg shadow-sm group-hover:scale-105 transition-transform duration-200">
            ✦
          </div>
          <span className="font-title-sm text-title-sm text-text-primary tracking-tight font-bold group-hover:text-primary transition-colors">
            CareerCopilot
          </span>
        </div>

          <nav className="hidden md:flex items-center gap-space-lg">
            {/* Features Mega Dropdown */}
            <div
              className="relative"
              ref={featuresMenuRef}
              onMouseEnter={() => setFeaturesMenuOpen(true)}
              onMouseLeave={() => setFeaturesMenuOpen(false)}
            >
              <button
                onClick={() => setFeaturesMenuOpen(!featuresMenuOpen)}
                className="flex items-center gap-1 font-label-nav text-label-nav text-on-surface-variant hover:text-on-surface transition-colors py-1 cursor-pointer focus:outline-none"
              >
                <span>Features</span>
                <span className={`material-symbols-outlined text-[16px] transition-transform duration-300 ease-out ${featuresMenuOpen ? 'rotate-180 text-primary' : ''}`}>
                  expand_more
                </span>
              </button>

              <div
                className={`absolute top-full -left-6 mt-2 w-80 bg-surface-light/95 backdrop-blur-2xl rounded-2xl shadow-2xl p-3 border border-border-subtle z-50 transition-all duration-200 ease-out origin-top-left ${
                  featuresMenuOpen
                    ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto visible'
                    : 'opacity-0 -translate-y-2 scale-95 pointer-events-none invisible'
                }`}
              >
                <div className="space-y-1">
                  <a
                    href="#features"
                    onClick={() => setFeaturesMenuOpen(false)}
                    className="dropdown-item flex items-start gap-3 p-2 rounded-xl hover:bg-surface-container transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 group-hover:bg-primary group-hover:text-on-primary transition-colors">
                      <span className="material-symbols-outlined text-[18px]">psychology</span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-text-primary group-hover:text-primary transition-colors">AI Resume Tailor</div>
                      <div className="text-[11px] text-text-secondary leading-tight mt-0.5">Real-time keyword calibration and ATS optimization</div>
                    </div>
                  </a>
                  <a
                    href="#features"
                    onClick={() => setFeaturesMenuOpen(false)}
                    className="dropdown-item flex items-start gap-3 p-2 rounded-xl hover:bg-surface-container transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-hero-mint/15 text-primary flex items-center justify-center flex-shrink-0 group-hover:bg-hero-mint group-hover:text-surface-dark transition-colors">
                      <span className="material-symbols-outlined text-[18px]">document_scanner</span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-text-primary group-hover:text-primary transition-colors">Neural ATS Scanner</div>
                      <div className="text-[11px] text-text-secondary leading-tight mt-0.5">Instant scoring against modern ATS parsers</div>
                    </div>
                  </a>
                  <a
                    href="#features"
                    onClick={() => setFeaturesMenuOpen(false)}
                    className="dropdown-item flex items-start gap-3 p-2 rounded-xl hover:bg-surface-container transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-warning-amber/15 text-warning-amber flex items-center justify-center flex-shrink-0 group-hover:bg-warning-amber group-hover:text-white transition-colors">
                      <span className="material-symbols-outlined text-[18px]">record_voice_over</span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-text-primary group-hover:text-warning-amber transition-colors">Interview Co-Pilot</div>
                      <div className="text-[11px] text-text-secondary leading-tight mt-0.5">AI mock interviews with real-time feedback</div>
                    </div>
                  </a>
                  <a
                    href="#features"
                    onClick={() => setFeaturesMenuOpen(false)}
                    className="dropdown-item flex items-start gap-3 p-2 rounded-xl hover:bg-surface-container transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-secondary/15 text-secondary flex items-center justify-center flex-shrink-0 group-hover:bg-secondary group-hover:text-white transition-colors">
                      <span className="material-symbols-outlined text-[18px]">auto_stories</span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-text-primary group-hover:text-secondary transition-colors">Smart Cover Letters</div>
                      <div className="text-[11px] text-text-secondary leading-tight mt-0.5">High-conversion targeted pitches in seconds</div>
                    </div>
                  </a>
                </div>
                <div className="mt-2 pt-2 border-t border-border-subtle/70 px-2 flex justify-between items-center text-[11px]">
                  <span className="text-text-tertiary">All AI models active</span>
                  <a href="#features" onClick={() => setFeaturesMenuOpen(false)} className="text-primary font-bold hover:underline flex items-center gap-0.5">
                    Explore all <span className="material-symbols-outlined text-[12px]">arrow_forward</span>
                  </a>
                </div>
              </div>
            </div>

            <a className="font-label-nav text-label-nav text-on-surface-variant hover:text-on-surface transition-colors" href="#how-it-works">
              How It Works
            </a>
            <Link className="font-label-nav text-label-nav text-on-surface-variant hover:text-on-surface transition-colors" to="/pricing">
              Pricing
            </Link>
            <a className="font-label-nav text-label-nav text-on-surface-variant hover:text-on-surface transition-colors" href="#faq">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-space-sm relative shrink-0">
            <Link className="hidden sm:inline-flex font-label-nav text-label-nav text-on-surface-variant hover:text-on-surface px-space-sm py-space-xs transition-colors shrink-0" to="/login">
              Log in
            </Link>
            <button
              onClick={() => navigate('/register')}
              className="bg-surface-dark text-on-primary font-label-pill text-label-pill px-3 py-1.5 sm:px-space-md sm:py-space-sm rounded-full hover:bg-surface-dark/90 hover:shadow-[0_0_12px_rgba(124,240,214,0.35)] transition-all flex items-center justify-center text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              Get Started
            </button>

            {/* Profile Avatar with Smooth Dropdown */}
            <div className="relative shrink-0" ref={profileMenuRef}>
              <button
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className={`w-8 h-8 rounded-full bg-primary flex items-center justify-center cursor-pointer transition-all duration-300 text-on-primary focus:outline-none shrink-0 ${
                  profileMenuOpen ? 'ring-2 ring-hero-mint scale-105 shadow-md' : 'hover:ring-2 hover:ring-hero-mint/50'
                }`}
                aria-label="User profile menu"
              >
                <span className={`material-symbols-outlined text-[18px] transition-transform duration-300 ${profileMenuOpen ? 'rotate-12 scale-110' : ''}`}>
                  person
                </span>
              </button>

              <div
                className={`absolute right-0 mt-2 w-56 bg-surface-light/95 backdrop-blur-xl rounded-2xl shadow-2xl p-2 border border-border-subtle z-50 transition-all duration-200 ease-out origin-top-right ${
                  profileMenuOpen
                    ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto visible'
                    : 'opacity-0 -translate-y-2 scale-95 pointer-events-none invisible'
                }`}
              >
                <div className="px-3 py-2 border-b border-border-subtle/60 mb-1">
                  <p className="text-xs font-bold text-text-primary">Quick Navigation</p>
                  <p className="text-[11px] text-text-secondary">CareerCopilot AI Workspace</p>
                </div>
                <Link
                  to="/login"
                  onClick={() => setProfileMenuOpen(false)}
                  className="dropdown-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-text-primary hover:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px] text-secondary">login</span>
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setProfileMenuOpen(false)}
                  className="dropdown-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-text-primary hover:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px] text-hero-mint">person_add</span>
                  Create Free Account
                </Link>
                <Link
                  to="/pricing"
                  onClick={() => setProfileMenuOpen(false)}
                  className="dropdown-item flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-text-primary hover:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px] text-warning-amber">workspace_premium</span>
                  Plans &amp; Pricing
                </Link>
              </div>
            </div>

            {/* Mobile Hamburger Toggle with Animated Morphing Icon */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden w-9 h-9 rounded-xl flex flex-col items-center justify-center gap-[5px] p-2 text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors focus:outline-none shrink-0"
              aria-label="Toggle navigation menu"
            >
              <span
                className={`w-5 h-[2px] bg-current rounded-full transition-all duration-300 ease-out origin-center ${
                  mobileMenuOpen ? 'rotate-45 translate-y-[7px]' : ''
                }`}
              />
              <span
                className={`w-5 h-[2px] bg-current rounded-full transition-all duration-200 ease-out ${
                  mobileMenuOpen ? 'opacity-0 scale-x-0' : 'opacity-100'
                }`}
              />
              <span
                className={`w-5 h-[2px] bg-current rounded-full transition-all duration-300 ease-out origin-center ${
                  mobileMenuOpen ? '-rotate-45 -translate-y-[7px]' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {/* Smooth Mobile Dropdown Menu */}
        <div
          className={`md:hidden overflow-hidden bg-surface-light/95 backdrop-blur-2xl transition-all duration-300 ease-out shadow-xl border-border-subtle ${
            mobileMenuOpen
              ? 'max-h-[460px] opacity-100 border-b translate-y-0'
              : 'max-h-0 opacity-0 -translate-y-2 pointer-events-none border-b-0'
          }`}
        >
          <div className="min-h-0 px-margin py-4 flex flex-col gap-1.5">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className={`dropdown-item px-4 py-2.5 rounded-xl font-label-nav text-sm text-text-primary hover:bg-surface-container transition-all duration-300 flex items-center justify-between transform ${
                mobileMenuOpen ? 'translate-x-0 opacity-100' : '-translate-x-3 opacity-0'
              }`}
              style={{ transitionDelay: mobileMenuOpen ? '40ms' : '0ms' }}
            >
              <span>Features</span>
              <span className="material-symbols-outlined text-[18px] text-text-tertiary">chevron_right</span>
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className={`dropdown-item px-4 py-2.5 rounded-xl font-label-nav text-sm text-text-primary hover:bg-surface-container transition-all duration-300 flex items-center justify-between transform ${
                mobileMenuOpen ? 'translate-x-0 opacity-100' : '-translate-x-3 opacity-0'
              }`}
              style={{ transitionDelay: mobileMenuOpen ? '80ms' : '0ms' }}
            >
              <span>How It Works</span>
              <span className="material-symbols-outlined text-[18px] text-text-tertiary">chevron_right</span>
            </a>
            <Link
              to="/pricing"
              onClick={() => setMobileMenuOpen(false)}
              className={`dropdown-item px-4 py-2.5 rounded-xl font-label-nav text-sm text-text-primary hover:bg-surface-container transition-all duration-300 flex items-center justify-between transform ${
                mobileMenuOpen ? 'translate-x-0 opacity-100' : '-translate-x-3 opacity-0'
              }`}
              style={{ transitionDelay: mobileMenuOpen ? '120ms' : '0ms' }}
            >
              <span>Pricing</span>
              <span className="material-symbols-outlined text-[18px] text-text-tertiary">chevron_right</span>
            </Link>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className={`dropdown-item px-4 py-2.5 rounded-xl font-label-nav text-sm text-text-primary hover:bg-surface-container transition-all duration-300 flex items-center justify-between transform ${
                mobileMenuOpen ? 'translate-x-0 opacity-100' : '-translate-x-3 opacity-0'
              }`}
              style={{ transitionDelay: mobileMenuOpen ? '160ms' : '0ms' }}
            >
              <span>FAQ</span>
              <span className="material-symbols-outlined text-[18px] text-text-tertiary">chevron_right</span>
            </a>
            <div
              className={`pt-2 mt-1 border-t border-border-subtle flex flex-col gap-2 transition-all duration-300 transform ${
                mobileMenuOpen ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
              }`}
              style={{ transitionDelay: mobileMenuOpen ? '200ms' : '0ms' }}
            >
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 rounded-xl text-xs font-semibold text-text-primary border border-border-subtle hover:bg-surface-container transition-colors"
              >
                Log In
              </Link>
              <button
                onClick={() => { setMobileMenuOpen(false); navigate('/register'); }}
                className="w-full text-center py-2.5 rounded-xl text-xs font-bold bg-surface-dark text-on-primary hover:bg-surface-dark/90 shadow-sm transition-all"
              >
                Get Started Free
              </button>
            </div>
          </div>
        </div>
      </header>
  );

  return (
    <div ref={containerRef} className="bg-surface font-body-base text-body-base text-on-surface antialiased selection:bg-secondary-container selection:text-on-secondary-fixed min-h-screen">
      {mounted && typeof document !== 'undefined' ? createPortal(headerJSX, document.body) : headerJSX}

      {/* MAIN CONTENT AREA */}
      <main className="w-full pt-16 bg-surface-container-low min-h-screen">
        <div className="flex flex-col w-full">
          {/* HERO SECTION */}
          <section className="relative w-full px-margin pt-space-xl pb-space-xl overflow-hidden">
            {/* Subtle Background Glows */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[720px] h-[360px] bg-gradient-to-tr from-hero-mint/20 via-tertiary-fixed-dim/25 to-transparent rounded-full blur-3xl pointer-events-none -z-10 transform-gpu will-change-transform" />

            <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
              {/* Top Pill Badge */}
              <div className="hero-anim-badge inline-flex items-center gap-space-xs px-space-md py-1 rounded-full bg-surface-light shadow-sm text-text-primary text-label-pill font-label-pill mb-space-md hover:scale-105 transition-transform cursor-default border border-border-subtle">
                <span className="text-secondary font-bold">✦</span>
                <span>AI-powered job search</span>
              </div>

              {/* Main Headline */}
              <h1 className="hero-anim-title font-headline-hero text-headline-hero text-text-primary max-w-3xl mb-space-sm tracking-tight font-bold">
                Your AI copilot for getting hired.
              </h1>

              {/* Supporting Text */}
              <p className="hero-anim-desc font-body-base text-body-base text-text-secondary max-w-xl mb-space-lg">
                Analyze every opportunity, tailor your applications, and prepare smarter for interviews—all from one intelligent workspace.
              </p>

              {/* Action CTAs */}
              <div className="hero-anim-cta flex flex-wrap items-center justify-center gap-space-md mb-space-xs">
                <button
                  onClick={() => navigate('/register')}
                  className="bg-surface-dark text-on-primary font-label-pill text-label-pill px-space-lg py-3 rounded-full hover:bg-surface-dark/90 shadow-sm hover:shadow-[0_0_18px_rgba(124,240,214,0.35)] transition-all flex items-center gap-space-xs"
                >
                  <span>Get Started Free</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
                <a
                  href="#how-it-works"
                  className="bg-surface-light text-text-primary font-label-pill text-label-pill px-space-lg py-3 rounded-full shadow-sm hover:bg-surface-container transition-colors border border-border-subtle"
                >
                  See How It Works
                </a>
              </div>
              <span className="hero-anim-cta font-caption text-caption text-text-tertiary mb-space-xl">No credit card required.</span>

              {/* HERO PRODUCT BENTO PREVIEW */}
              <div className="w-full max-w-5xl bg-surface-container-high p-3 sm:p-5 rounded-[2rem] shadow-xl relative transform-gpu" id="demo-dashboard">
                <div className="w-full bg-surface-light rounded-2xl p-4 sm:p-6 flex flex-col gap-space-md shadow-sm border border-border-subtle/50">
                  {/* Top Mockup Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-space-md pb-2 border-b border-border-subtle/40">
                    <div className="flex items-center gap-space-md">
                      <span className="font-headline-md text-title-sm text-text-primary font-bold">Target Pipeline</span>
                      <div className="flex items-center bg-surface-container-low p-1 rounded-full text-label-pill font-label-pill">
                        <button className="px-space-md py-1 rounded-full bg-surface-dark text-on-primary">Overview</button>
                        <button className="px-space-md py-1 rounded-full text-text-secondary hover:text-text-primary transition-colors">Match Audit</button>
                      </div>
                    </div>
                    <div className="flex items-center gap-space-sm">
                      <span className="inline-flex items-center gap-1 text-label-pill font-label-pill px-3 py-1 bg-success-pill-bg text-success-green rounded-full font-bold">
                        <span className="w-2 h-2 rounded-full bg-success-green animate-pulse" />
                        Active Role: Sr. Product Designer
                      </span>
                      <span className="text-caption font-caption text-text-secondary hidden sm:inline">Sync: 12s ago</span>
                    </div>
                  </div>

                  {/* Top Bento 4-Card Pods */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md text-left">
                    {/* Metric 1: Job Match */}
                    <div className="bento-metric-card bg-surface-container-low p-4 rounded-xl flex flex-col justify-between hover:-translate-y-1 transition-all border border-border-subtle/40 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-label-nav text-label-nav text-text-secondary">Job Match Rate</span>
                        <span className="material-symbols-outlined text-secondary text-[18px]">verified</span>
                      </div>
                      <div className="flex items-baseline gap-2 mb-3">
                        <span className="font-metric-display text-metric-display text-text-primary font-bold">82%</span>
                        <span className="text-label-pill font-label-pill text-success-green bg-success-pill-bg px-2 py-0.5 rounded-full font-bold">+5.4%</span>
                      </div>
                      <div className="bg-surface-dark text-on-primary p-2.5 rounded-lg flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="font-caption text-[10px] text-text-tertiary">Algorithm score</span>
                          <span className="font-label-pill text-[11px] text-hero-mint font-bold">High Relevancy</span>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-hero-mint/15 flex items-center justify-center font-bold text-hero-mint text-xs">
                          82%
                        </div>
                      </div>
                    </div>

                    {/* Metric 2: ATS Score */}
                    <div className="bento-metric-card bg-surface-container-low p-4 rounded-xl flex flex-col justify-between hover:-translate-y-1 transition-all border border-border-subtle/40 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-label-nav text-label-nav text-text-secondary">ATS Index</span>
                        <span className="material-symbols-outlined text-text-secondary text-[18px]">document_scanner</span>
                      </div>
                      <div className="flex items-baseline gap-2 mb-3">
                        <span className="font-metric-display text-metric-display text-text-primary font-bold">87<span className="text-title-sm text-text-tertiary">/100</span></span>
                        <span className="text-label-pill font-label-pill text-success-green bg-success-pill-bg px-2 py-0.5 rounded-full font-bold">+12 pts</span>
                      </div>
                      <div className="bg-surface-dark p-2.5 rounded-lg flex flex-col justify-between">
                        <div className="flex justify-between items-center text-[10px] text-text-tertiary font-caption mb-1">
                          <span>Pass Threshold</span>
                          <span className="text-hero-mint font-semibold">94% Target</span>
                        </div>
                        <div className="w-full bg-surface-tint/30 h-2 rounded-full overflow-hidden">
                          <div className="ats-target-bar bg-hero-mint h-full rounded-full" style={{ width: '87%' }} />
                        </div>
                      </div>
                    </div>

                    {/* Metric 3: Skills Delta */}
                    <div className="bento-metric-card bg-surface-container-low p-4 rounded-xl flex flex-col justify-between hover:-translate-y-1 transition-all border border-border-subtle/40 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-label-nav text-label-nav text-text-secondary">Keyword Gaps</span>
                        <span className="material-symbols-outlined text-warning-amber text-[18px]">bolt</span>
                      </div>
                      <div className="flex items-baseline gap-2 mb-3">
                        <span className="font-metric-display text-metric-display text-text-primary font-bold">3 Needs</span>
                        <span className="text-label-pill font-label-pill text-warning-amber bg-warning-pill-bg px-2 py-0.5 rounded-full font-bold">Review</span>
                      </div>
                      <div className="bg-surface-dark p-2.5 rounded-lg flex flex-wrap gap-1 items-center">
                        <span className="keyword-badge text-caption font-caption bg-warning-pill-bg/20 text-warning-amber px-2 py-0.5 rounded-full border border-warning-amber/30">TypeScript</span>
                        <span className="keyword-badge text-caption font-caption bg-warning-pill-bg/20 text-warning-amber px-2 py-0.5 rounded-full border border-warning-amber/30">Docker</span>
                        <span className="keyword-badge text-caption font-caption bg-warning-pill-bg/20 text-warning-amber px-2 py-0.5 rounded-full border border-warning-amber/30">AWS ECS</span>
                      </div>
                    </div>

                    {/* Metric 4: Interview Odds */}
                    <div className="bento-metric-card bg-surface-container-low p-4 rounded-xl flex flex-col justify-between hover:-translate-y-1 transition-all border border-border-subtle/40 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-label-nav text-label-nav text-text-secondary">Interview Likelihood</span>
                        <span className="material-symbols-outlined text-on-tertiary-container text-[18px]">psychology</span>
                      </div>
                      <div className="flex items-baseline gap-2 mb-3">
                        <span className="font-metric-display text-metric-display text-text-primary font-bold">91.4%</span>
                        <span className="text-label-pill font-label-pill text-success-green bg-success-pill-bg px-2 py-0.5 rounded-full font-bold">Top 5%</span>
                      </div>
                      <div className="bg-tertiary-container p-2.5 rounded-lg flex items-center justify-between text-on-tertiary">
                        <div className="flex flex-col">
                          <span className="font-caption text-[10px] text-tertiary-fixed-dim">Simulated rank</span>
                          <span className="font-label-pill text-[11px] text-on-tertiary font-bold">Direct Referral Tier</span>
                        </div>
                        <span className="material-symbols-outlined text-secondary-fixed text-[20px]">trending_up</span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Row: Asymmetric Split Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md text-left">
                    {/* Left Pod: AI Insight Prompt Card (Finzo inspired gradient) */}
                    <div className="bento-insight-card lg:col-span-5 rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-[#5FE6C9] via-[#7373fc] to-[#14151A] text-on-primary shadow-lg">
                      <div className="flex items-center justify-between z-10">
                        <span className="inline-flex items-center gap-1 font-label-pill text-caption bg-surface-dark/40 backdrop-blur-md px-3 py-1 rounded-full text-on-primary font-bold">
                          <span>✦</span> Realtime Copilot
                        </span>
                        <span className="text-caption font-caption text-surface-light/80 font-medium">Google Match</span>
                      </div>
                      <div className="my-6 z-10">
                        <p className="font-title-sm text-title-sm text-surface-light font-semibold mb-2 leading-snug">
                          "Your React &amp; Next.js background matches 94% of this criteria. Consider highlighting REST API scaling in paragraph 2."
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="skill-pill inline-flex items-center text-[11px] font-label-pill bg-success-pill-bg text-on-secondary-fixed px-2 py-0.5 rounded-full font-semibold">✓ Architecture verified</span>
                          <span className="skill-pill inline-flex items-center text-[11px] font-label-pill bg-warning-pill-bg text-on-secondary-fixed px-2 py-0.5 rounded-full font-semibold">! Add unit test stats</span>
                        </div>
                      </div>
                      <button
                        onClick={() => navigate('/register')}
                        className="bento-card-btn w-full py-2.5 bg-surface-dark text-on-primary font-label-pill text-label-pill rounded-full hover:bg-surface-dark/80 transition-all flex items-center justify-center gap-2 shadow-md z-10 font-bold"
                      >
                        <span>View Skill Gap Matrix</span>
                        <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                      </button>
                    </div>

                    {/* Right Pod: Role Tracking & Activity Stream */}
                    <div className="bento-opportunity-card lg:col-span-7 bg-surface-container-low p-5 rounded-2xl flex flex-col justify-between border border-border-subtle/50">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="font-title-sm text-title-sm text-text-primary font-bold">Featured Opportunity Preview</h4>
                          <p className="font-caption text-caption text-text-secondary">Synced directly from your tracking board</p>
                        </div>
                        <span className="font-label-pill text-label-pill bg-surface-light px-3 py-1 rounded-full text-text-primary shadow-sm font-semibold">Updated Today</span>
                      </div>

                      {/* Opportunity Item */}
                      <div className="bg-surface-light p-4 rounded-xl shadow-sm mb-3 flex flex-wrap items-center justify-between gap-3 border border-border-subtle/60">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl bg-surface-container flex items-center justify-center font-bold text-text-primary text-xl">
                            G
                          </div>
                          <div>
                            <h5 className="font-title-sm text-title-sm text-text-primary font-bold">Frontend Developer</h5>
                            <p className="font-caption text-caption text-text-secondary">Google • Mountain View, CA (Hybrid)</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="opportunity-badge bg-success-pill-bg text-success-green font-label-pill text-caption px-3 py-1 rounded-full font-bold">91% Match</span>
                          <span className="opportunity-badge bg-surface-dark text-on-primary font-label-pill text-caption px-3 py-1 rounded-full font-medium">Interview Stage</span>
                        </div>
                      </div>

                      {/* Mini Pipeline Tracker */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                        <div className="pipeline-tracker-pill bg-surface-light p-2.5 rounded-lg text-center shadow-sm border border-border-subtle/40">
                          <span className="block font-caption text-caption text-text-secondary">Resume</span>
                          <span className="font-label-pill text-label-pill text-success-green font-bold">✓ Polished</span>
                        </div>
                        <div className="pipeline-tracker-pill bg-surface-light p-2.5 rounded-lg text-center shadow-sm border border-border-subtle/40">
                          <span className="block font-caption text-caption text-text-secondary">Cover Letter</span>
                          <span className="font-label-pill text-label-pill text-success-green font-bold">✓ Generated</span>
                        </div>
                        <div className="pipeline-tracker-pill bg-surface-light p-2.5 rounded-lg text-center shadow-sm border border-border-subtle/40">
                          <span className="block font-caption text-caption text-text-secondary">Mock QA</span>
                          <span className="font-label-pill text-label-pill text-secondary font-bold">3 Completed</span>
                        </div>
                        <div className="pipeline-tracker-pill bg-surface-light p-2.5 rounded-lg text-center shadow-sm border border-border-subtle/40">
                          <span className="block font-caption text-caption text-text-secondary">Offer Ready</span>
                          <span className="font-label-pill text-label-pill text-text-primary font-bold">In 6 Days</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SOCIAL PROOF / TRUST STRIP */}
          <section className="social-proof-container w-full px-margin py-space-xl bg-surface-light border-y border-border-subtle/70">
            <div className="max-w-7xl mx-auto flex flex-col gap-space-lg">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-space-md divide-y md:divide-y-0 md:divide-x divide-border-subtle/50">
                <div className="flex flex-col items-center text-center p-3 sm:p-4">
                  <span className="stat-counter font-metric-display text-2xl sm:text-4xl font-extrabold text-text-primary tracking-tight" data-value="14800" data-suffix="+">
                    14,800+
                  </span>
                  <span className="font-caption text-xs sm:text-sm text-text-secondary mt-1">Resumes Analyzed</span>
                </div>
                <div className="flex flex-col items-center text-center p-3 sm:p-4 pt-4 md:pt-4">
                  <span className="stat-counter font-metric-display text-2xl sm:text-4xl font-extrabold text-primary tracking-tight" data-value="94.2" data-suffix="%">
                    94.2%
                  </span>
                  <span className="font-caption text-xs sm:text-sm text-text-secondary mt-1">Interview Rate Boost</span>
                </div>
                <div className="flex flex-col items-center text-center p-3 sm:p-4 pt-4 md:pt-4">
                  <span className="stat-counter font-metric-display text-2xl sm:text-4xl font-extrabold text-secondary tracking-tight" data-value="3.8" data-suffix="x">
                    3.8x
                  </span>
                  <span className="font-caption text-xs sm:text-sm text-text-secondary mt-1">Faster Submissions</span>
                </div>
                <div className="flex flex-col items-center text-center p-3 sm:p-4 pt-4 md:pt-4">
                  <span className="stat-counter font-metric-display text-2xl sm:text-4xl font-extrabold text-text-primary tracking-tight" data-value="8" data-suffix=" mins">
                    8 mins
                  </span>
                  <span className="font-caption text-xs sm:text-sm text-text-secondary mt-1">Avg Tailoring Time</span>
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-center justify-between gap-space-md pt-space-sm border-t border-border-subtle/40">
                <p className="font-title-sm text-xs sm:text-sm text-text-secondary font-medium text-center md:text-left">
                  Trusted by ambitious job seekers targeting top tech and product roles
                </p>
                <div className="flex flex-wrap items-center justify-center gap-space-xs">
                  <span className="trust-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low text-text-primary text-[11px] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary" /> Resume Analysis
                  </span>
                  <span className="trust-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low text-text-primary text-[11px] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-hero-mint" /> Job Matching
                  </span>
                  <span className="trust-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low text-text-primary text-[11px] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-on-tertiary-container" /> AI Applications
                  </span>
                  <span className="trust-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low text-text-primary text-[11px] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-warning-amber" /> Interview Prep
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* PROBLEM STATEMENT SECTION */}
          <section className="w-full px-margin py-space-xl" id="features">
            <div className="max-w-7xl mx-auto">
              <div className="text-center max-w-2xl mx-auto mb-space-xl">
                <span className="font-label-pill text-label-pill uppercase text-text-secondary tracking-wider font-bold">The Bottleneck</span>
                <h2 className="font-headline-lg text-headline-lg text-text-primary mt-1 font-bold">
                  Applying to jobs shouldn't feel like guesswork.
                </h2>
                <p className="font-body-base text-body-base text-text-secondary mt-2">
                  Generic resumes and blind applications cause 84% of candidates to fall through ATS filters before a human recruiter ever sees them.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
                {/* Problem Card 1 */}
                <div className="feature-problem-card bg-surface-light p-space-lg rounded-2xl shadow-sm flex flex-col justify-between border border-border-subtle/60">
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-error-container/60 text-error flex items-center justify-center mb-space-md">
                      <span className="material-symbols-outlined text-[24px]">content_copy</span>
                    </div>
                    <h3 className="font-title-sm text-title-sm text-text-primary mb-2 font-bold">Sending the same resume everywhere</h3>
                    <p className="font-body-base text-body-base text-text-secondary">
                      Recruiters instantly detect one-size-fits-all resumes. Tailoring manually for 50+ roles takes dozens of hours candidates simply do not have.
                    </p>
                  </div>
                  <div className="mt-space-md pt-space-sm border-t border-border-subtle/50 text-caption font-caption text-text-tertiary">
                    Impact: &lt; 3% callback probability
                  </div>
                </div>

                {/* Problem Card 2 */}
                <div className="feature-problem-card bg-surface-light p-space-lg rounded-2xl shadow-sm flex flex-col justify-between border border-border-subtle/60">
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-warning-pill-bg text-warning-amber flex items-center justify-center mb-space-md">
                      <span className="material-symbols-outlined text-[24px]">visibility_off</span>
                    </div>
                    <h3 className="font-title-sm text-title-sm text-text-primary mb-2 font-bold">Not knowing why you're rejected</h3>
                    <p className="font-body-base text-body-base text-text-secondary">
                      Ghosting and generic automated rejection emails give zero feedback on missing keywords, semantic mismatches, or layout parsing issues.
                    </p>
                  </div>
                  <div className="mt-space-md pt-space-sm border-t border-border-subtle/50 text-caption font-caption text-text-tertiary">
                    Impact: Continuous blind iteration
                  </div>
                </div>

                {/* Problem Card 3 */}
                <div className="feature-problem-card bg-surface-light p-space-lg rounded-2xl shadow-sm flex flex-col justify-between border border-border-subtle/60">
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-surface-container-high text-surface-tint flex items-center justify-center mb-space-md">
                      <span className="material-symbols-outlined text-[24px]">alarm_on</span>
                    </div>
                    <h3 className="font-title-sm text-title-sm text-text-primary mb-2 font-bold">Preparing too late for interviews</h3>
                    <p className="font-body-base text-body-base text-text-secondary">
                      Starting interview prep after getting an invite leaves only 48 hours to study behavioral models, company stacks, and technical scenario loops.
                    </p>
                  </div>
                  <div className="mt-space-md pt-space-sm border-t border-border-subtle/50 text-caption font-caption text-text-tertiary">
                    Impact: High anxiety &amp; low conversion
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SOLUTION WORKFLOW PIPELINE */}
          <section className="w-full px-margin py-space-xl bg-surface-light border-y border-border-subtle" id="how-it-works">
            <div className="max-w-7xl mx-auto">
              <div className="text-center max-w-2xl mx-auto mb-space-xl">
                <span className="font-label-pill text-label-pill uppercase text-secondary tracking-wider font-bold">End-to-End Orchestration</span>
                <h2 className="font-headline-lg text-headline-lg text-text-primary mt-1 font-bold">
                  From cold upload to signed offer letter.
                </h2>
                <p className="font-body-base text-body-base text-text-secondary mt-2">
                  CareerCopilot converts non-linear job hunting into a calibrated sequential pipeline.
                </p>
              </div>

              {/* Interactive Workflow Strip */}
              <div className="relative w-full overflow-x-auto pb-4">
                <div className="min-w-[900px] flex items-center justify-between gap-3 relative">
                  <div className="workflow-step-node flex-1 bg-surface-container-low p-4 rounded-xl text-center flex flex-col items-center border border-border-subtle/50">
                    <span className="material-symbols-outlined text-secondary text-[22px] mb-1">upload_file</span>
                    <span className="font-label-pill text-label-pill text-text-primary font-bold">1. Resume</span>
                    <span className="font-caption text-caption text-text-secondary">Raw PDF or Doc</span>
                  </div>
                  <span className="material-symbols-outlined text-text-tertiary text-[18px]">east</span>
                  <div className="workflow-step-node flex-1 bg-surface-container-low p-4 rounded-xl text-center flex flex-col items-center border border-border-subtle/50">
                    <span className="material-symbols-outlined text-text-primary text-[22px] mb-1">description</span>
                    <span className="font-label-pill text-label-pill text-text-primary font-bold">2. Job Post</span>
                    <span className="font-caption text-caption text-text-secondary">URL or Text dump</span>
                  </div>
                  <span className="material-symbols-outlined text-text-tertiary text-[18px]">east</span>
                  <div className="workflow-step-node flex-1 bg-surface-dark text-on-primary p-4 rounded-xl text-center flex flex-col items-center shadow-md">
                    <span className="material-symbols-outlined text-hero-mint text-[22px] mb-1">psychology</span>
                    <span className="font-label-pill text-label-pill text-on-primary font-bold">3. AI Analysis</span>
                    <span className="font-caption text-caption text-hero-mint font-semibold">Semantic match</span>
                  </div>
                  <span className="material-symbols-outlined text-text-tertiary text-[18px]">east</span>
                  <div className="workflow-step-node flex-1 bg-surface-container-low p-4 rounded-xl text-center flex flex-col items-center border border-border-subtle/50">
                    <span className="material-symbols-outlined text-secondary text-[22px] mb-1">tune</span>
                    <span className="font-label-pill text-label-pill text-text-primary font-bold">4. Optimization</span>
                    <span className="font-caption text-caption text-text-secondary">ATS tailored</span>
                  </div>
                  <span className="material-symbols-outlined text-text-tertiary text-[18px]">east</span>
                  <div className="workflow-step-node flex-1 bg-surface-container-low p-4 rounded-xl text-center flex flex-col items-center border border-border-subtle/50">
                    <span className="material-symbols-outlined text-on-tertiary-container text-[22px] mb-1">edit_note</span>
                    <span className="font-label-pill text-label-pill text-text-primary font-bold">5. Cover Letter</span>
                    <span className="font-caption text-caption text-text-secondary">Contextual copy</span>
                  </div>
                  <span className="material-symbols-outlined text-text-tertiary text-[18px]">east</span>
                  <div className="workflow-step-node flex-1 bg-surface-container-low p-4 rounded-xl text-center flex flex-col items-center border border-border-subtle/50">
                    <span className="material-symbols-outlined text-success-green text-[22px] mb-1">record_voice_over</span>
                    <span className="font-label-pill text-label-pill text-text-primary font-bold">6. Interview QA</span>
                    <span className="font-caption text-caption text-text-secondary">Simulated rubric</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* AI DIFFERENTIATOR SECTION */}
          <section className="w-full px-margin py-space-xl">
            <div className="ai-differentiator-card max-w-5xl mx-auto bg-surface-dark text-on-primary rounded-3xl p-6 sm:p-10 shadow-xl relative overflow-hidden">
              <div className="absolute -right-16 -top-16 w-80 h-80 bg-hero-mint/10 rounded-full blur-3xl pointer-events-none" />
              <div className="flex flex-col md:flex-row items-center justify-between gap-space-lg relative z-10">
                <div className="max-w-xl">
                  <span className="text-label-pill font-label-pill text-hero-mint uppercase tracking-wider font-bold">Semantic Intelligence</span>
                  <h2 className="font-headline-lg text-headline-lg text-on-primary mt-2 mb-space-md font-bold">
                    AI that understands the job—not just the words.
                  </h2>
                  <p className="font-body-base text-body-base text-text-tertiary mb-space-lg">
                    Basic tools perform simple keyword matching. CareerCopilot uses vector context graphs to recognize that your experience with "PostgreSQL optimization" directly fulfills their "Relational Database performance tuning" requirement.
                  </p>
                  <div className="flex items-center gap-space-md">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-hero-mint text-[20px]">check_circle</span>
                      <span className="text-label-pill font-label-pill text-on-primary font-bold">Contextual Equivalence</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-hero-mint text-[20px]">check_circle</span>
                      <span className="text-label-pill font-label-pill text-on-primary font-bold">Zero Fabrication</span>
                    </div>
                  </div>
                </div>
                <div className="w-full md:w-auto bg-surface-container-high/10 p-5 rounded-2xl backdrop-blur-md border border-surface-container-high/10 min-w-[280px]">
                  <div className="text-caption font-caption text-text-tertiary uppercase mb-2">Similarity Benchmark</div>
                  <div className="flex items-baseline justify-between mb-1">
                    <span className="font-title-sm text-title-sm text-on-primary font-bold">Vector Fit</span>
                    <span className="font-label-pill text-label-pill text-hero-mint font-bold">96.8%</span>
                  </div>
                  <div className="w-full bg-surface-container/20 h-2 rounded-full mb-4 overflow-hidden">
                    <div className="vector-fit-bar bg-hero-mint h-full rounded-full" style={{ width: '96.8%' }} />
                  </div>
                  <div className="flex items-baseline justify-between mb-1">
                    <span className="font-caption text-caption text-text-tertiary">Standard ATS</span>
                    <span className="font-caption text-caption text-text-tertiary">54.2%</span>
                  </div>
                  <div className="w-full bg-surface-container/20 h-1.5 rounded-full overflow-hidden">
                    <div className="ats-standard-bar bg-text-tertiary h-full rounded-full" style={{ width: '54.2%' }} />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* PRICING PREVIEW SECTION */}
          <section className="w-full px-margin py-space-xl bg-surface-light border-y border-border-subtle">
            <div className="max-w-7xl mx-auto">
              <div className="text-center max-w-2xl mx-auto mb-space-xl">
                <span className="font-label-pill text-label-pill uppercase text-text-secondary tracking-wider font-bold">Transparent Investment</span>
                <h2 className="font-headline-lg text-headline-lg text-text-primary mt-1 font-bold">
                  Simple pricing for ambitious careers.
                </h2>
                <p className="font-body-base text-body-base text-text-secondary mt-2">
                  Start for free. Upgrade anytime you are actively sending applications.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg items-stretch">
                {/* Tier 1: Free */}
                <div className="pricing-tier-card bg-surface-container-low p-space-lg rounded-2xl flex flex-col justify-between border border-border-subtle/50">
                  <div>
                    <h3 className="font-title-sm text-title-sm text-text-primary font-bold">Free</h3>
                    <p className="font-caption text-caption text-text-secondary mb-space-md">For initial resume auditing</p>
                    <div className="mb-space-lg">
                      <span className="font-headline-hero text-headline-hero text-text-primary font-bold">₹0</span>
                      <span className="font-caption text-caption text-text-secondary">/ forever</span>
                    </div>
                    <ul className="space-y-space-sm font-label-nav text-label-nav text-text-secondary mb-space-lg">
                      <li className="flex items-center gap-2 text-text-primary">
                        <span className="material-symbols-outlined text-secondary text-[16px]">check</span> 2 Resume ATS Audits/mo
                      </li>
                      <li className="flex items-center gap-2 text-text-primary">
                        <span className="material-symbols-outlined text-secondary text-[16px]">check</span> 5 Job Match Scans
                      </li>
                      <li className="flex items-center gap-2 text-text-primary">
                        <span className="material-symbols-outlined text-secondary text-[16px]">check</span> Basic Kanban board
                      </li>
                      <li className="flex items-center gap-2 text-text-tertiary">
                        <span className="material-symbols-outlined text-[16px]">close</span> AI Bullet Optimization
                      </li>
                    </ul>
                  </div>
                  <button
                    onClick={() => navigate('/register')}
                    className="pricing-btn w-full py-2.5 rounded-full bg-surface-light text-text-primary font-label-pill text-label-pill hover:bg-surface-container-high transition-colors shadow-sm border border-border-subtle font-bold"
                  >
                    Get Started Free
                  </button>
                </div>

                {/* Tier 2: Pro */}
                <div className="pricing-tier-card bg-surface-dark text-on-primary p-space-lg rounded-2xl flex flex-col justify-between shadow-xl relative -mt-2 md:-mt-4">
                  <div className="absolute top-4 right-4 bg-hero-mint text-on-secondary-fixed text-[11px] font-bold px-3 py-0.5 rounded-full uppercase tracking-wider">
                    Most Popular
                  </div>
                  <div>
                    <h3 className="font-title-sm text-title-sm text-on-primary font-bold">Pro Monthly</h3>
                    <p className="font-caption text-caption text-text-tertiary mb-space-md">For active interview searchers</p>
                    <div className="mb-space-lg">
                      <span className="font-headline-hero text-headline-hero text-on-primary font-bold">₹299</span>
                      <span className="font-caption text-caption text-text-tertiary">/ month</span>
                    </div>
                    <ul className="space-y-space-sm font-label-nav text-label-nav text-surface-variant mb-space-lg">
                      <li className="flex items-center gap-2 text-on-primary">
                        <span className="material-symbols-outlined text-hero-mint text-[16px]">check</span> Unlimited ATS Audits
                      </li>
                      <li className="flex items-center gap-2 text-on-primary">
                        <span className="material-symbols-outlined text-hero-mint text-[16px]">check</span> Unlimited Tailored Applications
                      </li>
                      <li className="flex items-center gap-2 text-on-primary">
                        <span className="material-symbols-outlined text-hero-mint text-[16px]">check</span> AI STAR Interview Simulator
                      </li>
                      <li className="flex items-center gap-2 text-on-primary">
                        <span className="material-symbols-outlined text-hero-mint text-[16px]">check</span> Cover Letter Copilot
                      </li>
                    </ul>
                  </div>
                  <button
                    onClick={() => navigate('/register')}
                    className="pricing-btn w-full py-3 rounded-full bg-hero-mint text-on-secondary-fixed font-label-pill text-label-pill hover:brightness-105 transition-all shadow-md font-bold"
                  >
                    Start 7-Day Free Trial
                  </button>
                </div>

                {/* Tier 3: Pro Annual */}
                <div className="pricing-tier-card bg-surface-container-low p-space-lg rounded-2xl flex flex-col justify-between border border-border-subtle/50">
                  <div>
                    <h3 className="font-title-sm text-title-sm text-text-primary font-bold">Pro Annual</h3>
                    <p className="font-caption text-caption text-text-secondary mb-space-md">Save 30% on full-year hiring prep</p>
                    <div className="mb-space-lg">
                      <span className="font-headline-hero text-headline-hero text-text-primary font-bold">₹2,499</span>
                      <span className="font-caption text-caption text-text-secondary">/ year</span>
                    </div>
                    <ul className="space-y-space-sm font-label-nav text-label-nav text-text-secondary mb-space-lg">
                      <li className="flex items-center gap-2 text-text-primary">
                        <span className="material-symbols-outlined text-secondary text-[16px]">check</span> Everything in Pro Monthly
                      </li>
                      <li className="flex items-center gap-2 text-text-primary">
                        <span className="material-symbols-outlined text-secondary text-[16px]">check</span> Priority AI Queue latency
                      </li>
                      <li className="flex items-center gap-2 text-text-primary">
                        <span className="material-symbols-outlined text-secondary text-[16px]">check</span> Dedicated Career Review Session
                      </li>
                      <li className="flex items-center gap-2 text-text-primary">
                        <span className="material-symbols-outlined text-secondary text-[16px]">check</span> Early access to new models
                      </li>
                    </ul>
                  </div>
                  <button
                    onClick={() => navigate('/register')}
                    className="pricing-btn w-full py-2.5 rounded-full bg-surface-light text-text-primary font-label-pill text-label-pill hover:bg-surface-container-high transition-colors shadow-sm border border-border-subtle font-bold"
                  >
                    Upgrade Annually
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* FAQ ACCORDION SECTION */}
          <section className="w-full px-margin py-space-xl bg-surface-light" id="faq">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-space-xl">
                <span className="font-label-pill text-label-pill uppercase text-text-secondary tracking-wider font-bold">Common Questions</span>
                <h2 className="font-headline-lg text-headline-lg text-text-primary mt-1 font-bold">
                  Frequently asked questions.
                </h2>
              </div>
              <div className="space-y-space-md">
                {[
                  {
                    q: 'Will the AI invent fake experience on my resume?',
                    a: 'Never. CareerCopilot is built on a strict zero-hallucination constraint. It reframes and quantifies your authentic existing projects, highlighting matches without fabricating companies, metrics, or technologies you haven\'t mastered.'
                  },
                  {
                    q: 'How is this different from pasting my resume into ChatGPT?',
                    a: 'Generic LLMs do not run deterministic ATS parser emulators, nor do they track semantic gap weights against millions of verified tech job specs. CareerCopilot combines proprietary parsing graphs with calibrated LLM scoring.'
                  },
                  {
                    q: 'Can I cancel my Pro subscription after I land a job?',
                    a: 'Yes, anytime with one click in your settings. You retain lifetime export access to all generated resumes and interview sheets.'
                  }
                ].map((faq, idx) => (
                  <div
                    key={idx}
                    className="faq-accordion-item bg-surface-container-low rounded-xl p-space-md cursor-pointer transition-colors hover:bg-surface-container border border-border-subtle/50"
                    onClick={() => toggleFaq(idx)}
                  >
                    <div className="flex justify-between items-center">
                      <h4 className="font-title-sm text-title-sm text-text-primary font-bold">{faq.q}</h4>
                      <span className="material-symbols-outlined text-text-secondary transition-transform">
                        {openFaq === idx ? 'expand_less' : 'expand_more'}
                      </span>
                    </div>
                    <div
                      className={`grid transition-all duration-300 ease-in-out ${
                        openFaq === idx
                          ? 'grid-rows-[1fr] opacity-100 mt-space-sm pt-space-xs'
                          : 'grid-rows-[0fr] opacity-0'
                      } overflow-hidden`}
                    >
                      <div className="min-h-0 font-body-base text-body-base text-text-secondary border-t border-border-subtle/40 pt-2">
                        {faq.a}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* FINAL CTA BANNER */}
          <section className="w-full px-margin py-space-xl">
            <div className="cta-banner-card max-w-7xl mx-auto bg-surface-dark text-on-primary rounded-3xl p-8 sm:p-14 text-center relative overflow-hidden shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-r from-hero-mint/15 via-tertiary-fixed-dim/10 to-transparent pointer-events-none" />
              <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
                <span className="inline-flex items-center gap-1 text-label-pill font-label-pill px-3 py-1 rounded-full bg-hero-mint/20 text-hero-mint mb-space-md font-bold">
                  <span>✦</span> Ready to level up?
                </span>
                <h2 className="font-headline-hero text-headline-hero text-on-primary mb-space-md tracking-tight font-bold">
                  Your next opportunity deserves a smarter application.
                </h2>
                <p className="font-body-base text-body-base text-text-tertiary mb-space-lg">
                  Join thousands of candidates landing more interviews with AI tailored resumes, proactive interview prep, and live application intelligence.
                </p>
                <button
                  onClick={() => navigate('/register')}
                  className="cta-banner-btn bg-hero-mint text-on-secondary-fixed font-label-pill text-label-pill px-space-xl py-3.5 rounded-full hover:brightness-105 shadow-[0_0_24px_rgba(124,240,214,0.4)] transition-all flex items-center gap-2 font-bold"
                >
                  <span>Get Started Free</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="w-full bg-surface-light border-t border-border-subtle pt-space-xl pb-space-xl">
        <div className="max-w-7xl mx-auto px-margin">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-space-lg mb-space-xl">
            <div className="md:col-span-2 flex flex-col gap-space-sm">
              <div
                onClick={handleLogoClick}
                className="flex items-center gap-space-sm cursor-pointer group select-none"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleLogoClick(e)}
                aria-label="CareerCopilot Home"
              >
                <div className="w-7 h-7 rounded-lg bg-surface-dark flex items-center justify-center text-hero-mint font-bold text-sm group-hover:scale-105 transition-transform duration-200">
                  ✦
                </div>
                <span className="font-title-sm text-title-sm text-text-primary tracking-tight font-bold group-hover:text-primary transition-colors">CareerCopilot</span>
              </div>
              <p className="font-body-base text-body-base text-text-secondary max-w-sm">
                Your AI copilot for getting hired. Data-backed progression, interview intelligence, and seamless resume matching.
              </p>
            </div>
            <div>
              <div className="font-label-pill text-label-pill text-text-primary uppercase mb-space-md tracking-wider font-bold">Product</div>
              <ul className="space-y-space-sm font-label-nav text-label-nav">
                <li><a className="text-on-surface-variant hover:text-on-surface transition-colors" href="#features">Resume Tailoring</a></li>
                <li><a className="text-on-surface-variant hover:text-on-surface transition-colors" href="#features">Interview Simulator</a></li>
                <li><Link className="text-on-surface-variant hover:text-on-surface transition-colors" to="/pricing">Pricing</Link></li>
              </ul>
            </div>
            <div>
              <div className="font-label-pill text-label-pill text-text-primary uppercase mb-space-md tracking-wider font-bold">Resources</div>
              <ul className="space-y-space-sm font-label-nav text-label-nav">
                <li><a className="text-on-surface-variant hover:text-on-surface transition-colors" href="#how-it-works">Documentation</a></li>
                <li><a className="text-on-surface-variant hover:text-on-surface transition-colors" href="#faq">Guides &amp; FAQ</a></li>
              </ul>
            </div>
            <div>
              <div className="font-label-pill text-label-pill text-text-primary uppercase mb-space-md tracking-wider font-bold">Company</div>
              <ul className="space-y-space-sm font-label-nav text-label-nav">
                <li><Link className="text-on-surface-variant hover:text-on-surface transition-colors" to="/">About Us</Link></li>
                <li><Link className="text-on-surface-variant hover:text-on-surface transition-colors" to="/pricing">Plans</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border-subtle pt-space-lg flex flex-col sm:flex-row items-center justify-between gap-space-md font-caption text-caption text-text-secondary">
            <p>© 2026 CareerCopilot. All rights reserved.</p>
            <div className="flex items-center gap-space-lg">
              <span className="hover:text-on-surface cursor-pointer transition-colors">Security</span>
              <span className="hover:text-on-surface cursor-pointer transition-colors">Cookies</span>
              <span className="hover:text-on-surface cursor-pointer transition-colors">Compliance</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
