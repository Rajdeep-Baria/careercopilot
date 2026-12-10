import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { isReducedMotion } from '../utils/motion';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export function Pricing() {
  const navigate = useNavigate();
  const pageRef = useRef(null);

  useEffect(() => {
    if (isReducedMotion()) return;

    const ctx = gsap.context(() => {
      // 1. Header Entrance
      gsap.fromTo(
        '.pricing-header-anim',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }
      );

      // 2. Pricing Tier Cards Staggered on every scroll
      gsap.fromTo(
        '.pricing-tier-card',
        { y: 35, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.pricing-cards-grid',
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

      // 3. Feature check items cascade
      gsap.fromTo(
        '.pricing-feature-item',
        { x: -10, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.pricing-cards-grid',
            start: 'top 80%',
            toggleActions: 'play reverse play reverse'
          },
          x: 0,
          opacity: 1,
          duration: 0.35,
          stagger: 0.04,
          ease: 'power2.out'
        }
      );

      // 4. Action buttons pop
      gsap.fromTo(
        '.pricing-btn-anim',
        { scale: 0.95, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.pricing-cards-grid',
            start: 'top 75%',
            toggleActions: 'play reverse play reverse'
          },
          scale: 1,
          opacity: 1,
          duration: 0.4,
          stagger: 0.08,
          ease: 'back.out(1.5)'
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef} className="min-h-screen bg-background font-body-base text-text-primary py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h1 className="pricing-header-anim font-headline-hero text-headline-hero font-bold text-text-primary mb-3">
          Transparent Plans for Every Job Hunter
        </h1>
        <p className="pricing-header-anim text-text-secondary text-body-base">
          Start for free and upgrade as your application workflow accelerates. No hidden fees or dark cancellation patterns.
        </p>
      </div>

      <div className="pricing-cards-grid grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Free Plan */}
        <Card variant="light" padding="p-8" className="pricing-tier-card flex flex-col justify-between">
          <div>
            <h3 className="font-title-sm text-headline-md font-bold text-text-primary">Free</h3>
            <p className="text-caption text-text-secondary mt-1">Ideal for getting started</p>
            <div className="my-6">
              <span className="font-headline-hero text-4xl font-bold">₹0</span>
              <span className="text-text-secondary text-body-base"> / month</span>
            </div>
            <ul className="space-y-3 text-body-medium text-text-primary">
              <li className="pricing-feature-item flex items-center"><Check className="w-4 h-4 text-success-green mr-2" /> 1 resume upload</li>
              <li className="pricing-feature-item flex items-center"><Check className="w-4 h-4 text-success-green mr-2" /> 3 job analyses/month</li>
              <li className="pricing-feature-item flex items-center"><Check className="w-4 h-4 text-success-green mr-2" /> Basic ATS analysis</li>
              <li className="pricing-feature-item flex items-center"><Check className="w-4 h-4 text-success-green mr-2" /> 10 tracked applications</li>
              <li className="pricing-feature-item flex items-center"><Check className="w-4 h-4 text-success-green mr-2" /> 2 resume versions</li>
            </ul>
          </div>
          <Button variant="secondary" size="lg" fullWidth onClick={() => navigate('/register')} className="pricing-btn-anim mt-8">
            Get Started Free
          </Button>
        </Card>

        {/* Pro Monthly Plan */}
        <Card variant="dark" padding="p-8" className="pricing-tier-card flex flex-col justify-between relative ring-2 ring-hero-mint">
          <span className="absolute -top-3.5 right-6 px-3 py-1 rounded-full bg-hero-mint text-text-primary font-label-pill text-label-pill font-bold">
            MOST POPULAR
          </span>
          <div>
            <h3 className="font-title-sm text-headline-md font-bold text-surface-bright">Pro</h3>
            <p className="text-caption text-text-secondary mt-1">For active job seekers</p>
            <div className="my-6">
              <span className="font-headline-hero text-4xl font-bold text-surface-bright">₹299</span>
              <span className="text-text-secondary text-body-base"> / month</span>
            </div>
            <ul className="space-y-3 text-body-medium text-surface-bright">
              <li className="pricing-feature-item flex items-center"><Check className="w-4 h-4 text-hero-mint mr-2" /> Unlimited resume uploads</li>
              <li className="pricing-feature-item flex items-center"><Check className="w-4 h-4 text-hero-mint mr-2" /> Unlimited job analyses</li>
              <li className="pricing-feature-item flex items-center"><Check className="w-4 h-4 text-hero-mint mr-2" /> Advanced ATS & skill gap analysis</li>
              <li className="pricing-feature-item flex items-center"><Check className="w-4 h-4 text-hero-mint mr-2" /> Unlimited cover letters</li>
              <li className="pricing-feature-item flex items-center"><Check className="w-4 h-4 text-hero-mint mr-2" /> Unlimited application tracking</li>
              <li className="pricing-feature-item flex items-center"><Check className="w-4 h-4 text-hero-mint mr-2" /> Priority AI processing</li>
            </ul>
          </div>
          <Button variant="mint" size="lg" fullWidth onClick={() => navigate('/register')} className="pricing-btn-anim mt-8">
            Upgrade to Pro
          </Button>
        </Card>

        {/* Pro Annual Plan */}
        <Card variant="light" padding="p-8" className="pricing-tier-card flex flex-col justify-between">
          <div>
            <h3 className="font-title-sm text-headline-md font-bold text-text-primary">Pro Annual</h3>
            <p className="text-caption text-text-secondary mt-1">Save ₹1,089 every year</p>
            <div className="my-6">
              <span className="font-headline-hero text-4xl font-bold">₹2,499</span>
              <span className="text-text-secondary text-body-base"> / year</span>
            </div>
            <ul className="space-y-3 text-body-medium text-text-primary">
              <li className="pricing-feature-item flex items-center"><Check className="w-4 h-4 text-success-green mr-2" /> Everything in Pro</li>
              <li className="pricing-feature-item flex items-center"><Check className="w-4 h-4 text-success-green mr-2" /> Equivalent ~₹208/month</li>
              <li className="pricing-feature-item flex items-center"><Check className="w-4 h-4 text-success-green mr-2" /> Full 1-year access</li>
            </ul>
          </div>
          <Button variant="secondary" size="lg" fullWidth onClick={() => navigate('/register')} className="pricing-btn-anim mt-8">
            Get Annual Pro
          </Button>
        </Card>
      </div>
    </div>
  );
}

