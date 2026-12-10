import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isReducedMotion } from '../utils/motion';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export function AuthLayout({ children }) {
  const containerRef = useRef(null);

  const handleLogoClick = (e) => {
    e?.preventDefault?.();
    window.location.replace('/');
  };

  useEffect(() => {
    if (isReducedMotion()) return;

    const ctx = gsap.context(() => {
      // 1. Narrative & Brand Pill Entrance
      gsap.fromTo(
        '.auth-narrative-anim',
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }
      );

      // 2. Stage Preview Cards Staggered Reveal
      gsap.fromTo(
        '.auth-stage-card',
        { y: 30, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.auth-stage-container',
            start: 'top 85%',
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

      // 3. Skill Gap Badges Pop
      gsap.fromTo(
        '.auth-skill-badge',
        { scale: 0.7, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.auth-stage-container',
            start: 'top 80%',
            toggleActions: 'play reverse play reverse'
          },
          scale: 1,
          opacity: 1,
          duration: 0.35,
          stagger: 0.06,
          ease: 'back.out(1.7)'
        }
      );

      // 4. Form Container Card Entrance
      gsap.fromTo(
        '.auth-form-card',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <main ref={containerRef} className="w-full min-h-screen bg-background flex flex-col justify-center items-center font-body-base text-text-primary antialiased">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* LEFT COLUMN: Product Visual Preview (Matched to Stitch) */}
          <div className="lg:col-span-7 flex flex-col space-y-6">
            {/* Brand Narrative & Value Pill */}
            <div className="flex flex-col space-y-3">
              <div
                onClick={handleLogoClick}
                className="auth-narrative-anim inline-flex items-center space-x-2 self-start px-3 py-1 rounded-full bg-surface-container-high text-text-primary cursor-pointer hover:bg-surface-container transition-colors group select-none"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleLogoClick(e)}
                aria-label="CareerCopilot Home"
              >
                <span className="text-hero-mint group-hover:scale-110 transition-transform">✦</span>
                <span className="font-label-pill text-label-pill uppercase tracking-wider text-text-primary">
                  CareerCopilot Workspace
                </span>
              </div>
              <h1 className="auth-narrative-anim font-headline-hero text-headline-hero text-text-primary max-w-xl">
                Apply smarter.<br />
                <span className="text-text-secondary">Prepare better.</span> Get hired.
              </h1>
              <p className="auth-narrative-anim font-body-base text-body-base text-text-secondary max-w-lg">
                Trusted by students, freshers, and tech professionals transitioning into high-impact roles at top companies worldwide.
              </p>
            </div>

            {/* Miniature Interactive CareerCopilot Dashboard Stage */}
            <div className="auth-stage-container relative w-full rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-surface-light via-surface-container-low to-surface-container shadow-xl overflow-hidden">
              {/* Decorative Ambient Glows */}
              <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-hero-mint/20 blur-3xl pointer-events-none"></div>
              <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-[#6C6CF5]/15 blur-3xl pointer-events-none"></div>

              <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5">
                {/* Left Pod: Match Velocity & Skill Gap */}
                <div className="md:col-span-6 flex flex-col space-y-4">
                  <div className="auth-stage-card bg-surface-light rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <div className="w-8 h-8 rounded-full bg-success-pill-bg flex items-center justify-center text-success-green">
                          <span className="material-symbols-outlined text-base">analytics</span>
                        </div>
                        <div>
                          <p className="font-label-pill text-label-pill text-text-secondary">Profile Velocity</p>
                          <h4 className="font-title-sm text-title-sm text-text-primary font-bold">Match Accuracy</h4>
                        </div>
                      </div>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-success-pill-bg text-success-green font-label-pill text-label-pill">
                        +5.9%
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="relative w-20 h-20 flex items-center justify-center">
                        <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 36 36">
                          <path className="text-surface-container" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3.5" />
                          <path className="text-secondary" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeDasharray="82, 100" strokeLinecap="round" strokeWidth="3.5" />
                        </svg>
                        <div className="absolute flex flex-col items-center justify-center text-center">
                          <span className="font-headline-md text-headline-md text-text-primary font-bold">82%</span>
                        </div>
                      </div>
                      <div className="flex flex-col text-right">
                        <span className="font-caption text-caption text-text-secondary">Current target</span>
                        <span className="font-body-medium text-body-medium text-text-primary font-semibold">Staff L5 Roles</span>
                        <span className="font-caption text-caption text-success-green mt-1 flex items-center justify-end">
                          <span className="material-symbols-outlined text-xs mr-0.5">check_circle</span> High calibration
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="auth-stage-card bg-surface-light rounded-2xl p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-label-pill text-label-pill text-text-secondary uppercase tracking-wide">Target Skill Gap</span>
                      <span className="font-caption text-caption text-text-tertiary">3 detected</span>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className="auth-skill-badge inline-flex items-center px-3 py-1 rounded-full bg-warning-pill-bg text-warning-amber font-label-pill text-label-pill">
                        <span className="mr-1 text-xs font-bold">!</span> TypeScript
                      </span>
                      <span className="auth-skill-badge inline-flex items-center px-3 py-1 rounded-full bg-warning-pill-bg text-warning-amber font-label-pill text-label-pill">
                        <span className="mr-1 text-xs font-bold">!</span> Docker
                      </span>
                      <span className="auth-skill-badge inline-flex items-center px-3 py-1 rounded-full bg-warning-pill-bg text-warning-amber font-label-pill text-label-pill">
                        <span className="mr-1 text-xs font-bold">!</span> AWS
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Pod: High Contrast Dark Pod */}
                <div className="md:col-span-6 flex flex-col space-y-4">
                  <div className="auth-stage-card bg-surface-dark rounded-2xl p-5 text-surface-bright shadow-lg flex flex-col justify-between relative overflow-hidden">
                    <div className="flex items-start justify-between z-10">
                      <div>
                        <span className="font-caption text-caption text-text-secondary uppercase tracking-wider">Algorithmic Resume Pass</span>
                        <p className="font-title-sm text-title-sm text-surface-bright mt-0.5 font-bold">ATS Index Score</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-hero-mint/20 text-hero-mint font-label-pill text-label-pill font-bold">
                        Optima 9.4
                      </span>
                    </div>
                    <div className="flex items-baseline space-x-2 my-2 z-10">
                      <span className="font-headline-hero text-headline-hero text-surface-bright font-bold">87</span>
                      <span className="font-body-medium text-body-medium text-text-secondary">/ 100</span>
                    </div>
                    <div className="w-full h-12 mt-1 z-10">
                      <svg className="w-full h-full text-hero-mint" fill="none" preserveAspectRatio="none" viewBox="0 0 160 40">
                        <path d="M0 32 L20 28 L40 34 L65 18 L90 22 L115 10 L140 14 L160 4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
                        <path d="M0 32 L20 28 L40 34 L65 18 L90 22 L115 10 L140 14 L160 4 L160 40 L0 40 Z" fill="currentColor" fillOpacity="0.12" />
                      </svg>
                    </div>
                  </div>

                  <div className="auth-stage-card bg-surface-light rounded-2xl p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-label-pill text-label-pill text-text-secondary uppercase">Active Pipeline</span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#6C6CF5]/10 text-[#6C6CF5] font-label-pill text-label-pill">
                        Interview
                      </span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center font-title-sm text-text-primary font-bold">
                        G
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-title-sm text-title-sm text-text-primary truncate font-semibold">Frontend Developer</p>
                        <p className="font-caption text-caption text-text-secondary truncate">Google • Mountain View, CA</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Auth Form Container */}
          <div className="lg:col-span-5 flex justify-center w-full">
            <div className="auth-form-card w-full max-w-md bg-surface-light rounded-3xl p-8 sm:p-10 shadow-xl relative border border-border-subtle">
              {children}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
