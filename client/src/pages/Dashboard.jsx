import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useAuth } from '../context/AuthContext';
import { useResume } from '../hooks/useResume';
import { useJobs } from '../hooks/useJobs';
import { useApplications } from '../hooks/useApplications';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { countUp, isReducedMotion } from '../utils/motion';
import gsap from 'gsap';

export function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { resumes } = useResume();
  const { jobs } = useJobs();
  const { applications, addApplication } = useApplications();

  // Active filters and toggles
  const [dateRange, setDateRange] = useState('30d');
  const [chartView, setChartView] = useState('bar'); // 'bar' | 'line'
  const [showTrackModal, setShowTrackModal] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Number animation refs
  const appsNumRef = useRef(null);
  const interviewsNumRef = useRef(null);
  const matchNumRef = useRef(null);
  const resumeNumRef = useRef(null);

  // Quick Application Form State
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [status, setStatus] = useState('Applied');
  const [matchScore, setMatchScore] = useState(88);
  const [submitting, setSubmitting] = useState(false);

  // Dynamic user name & greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };
  const userName = user?.name ? user.name.split(' ')[0] : 'User';

  // Metrics dynamically derived from real user data
  const totalApps = applications.length;
  const interviewCount = applications.filter((a) => a.status === 'Interview').length;
  const displayInterviews = interviewCount;

  const calculatedAvgMatch =
    jobs.length > 0
      ? Math.round(jobs.reduce((acc, j) => acc + (j.analysis?.matchScore || 0), 0) / jobs.length)
      : 0;

  const topResumeScore =
    resumes.length > 0 && resumes[0].atsScore ? resumes[0].atsScore : 0;

  // Pipeline conversion counts strictly from user applications
  const savedCount = applications.filter((a) => a.status === 'Saved').length;
  const appliedCount = applications.filter((a) => a.status === 'Applied').length;
  const screenCount = applications.filter((a) => a.status === 'Screening').length;
  const loopCount = applications.filter((a) => a.status === 'Interview').length;
  const offerCount = applications.filter((a) => a.status === 'Offer').length;
  const totalNodes = applications.length;
  const winRate = totalNodes > 0 ? ((offerCount / totalNodes) * 100).toFixed(1) : '0.0';

  // Derived real missing skills from user analyzed jobs
  const missingSkills = Array.from(
    new Set(jobs.flatMap((j) => j.analysis?.missingSkills || []))
  ).slice(0, 4);

  // Group real applications by day/bucket for the activity graph
  const getActivityBuckets = () => {
    const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 14 : dateRange === '3m' ? 12 : 12;
    const buckets = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      if (dateRange === '7d' || dateRange === '30d') {
        d.setDate(now.getDate() - i);
        const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const shortDay = d.toLocaleDateString('en-US', { weekday: 'narrow' });
        const count = applications.filter((a) => {
          const appDate = new Date(a.createdAt || a.appliedAt || Date.now());
          return appDate.toDateString() === d.toDateString();
        }).length;
        buckets.push({ label, shortDay, count, date: d });
      } else {
        // Group by weeks
        d.setDate(now.getDate() - i * 7);
        const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const count = applications.filter((a) => {
          const appDate = new Date(a.createdAt || a.appliedAt || Date.now());
          const diffDays = Math.abs(now - appDate) / (1000 * 60 * 60 * 24);
          return diffDays >= i * 7 && diffDays < (i + 1) * 7;
        }).length;
        buckets.push({ label, shortDay: `W${days - i}`, count, date: d });
      }
    }
    return buckets;
  };

  const activityBuckets = getActivityBuckets();
  const maxBucketCount = Math.max(...activityBuckets.map((b) => b.count), 1);

  // Animate stat counters on data updates
  useEffect(() => {
    if (appsNumRef.current) countUp(appsNumRef.current, totalApps, { duration: 0.25 });
    if (interviewsNumRef.current) countUp(interviewsNumRef.current, displayInterviews, { duration: 0.25 });
    if (matchNumRef.current && calculatedAvgMatch > 0) countUp(matchNumRef.current, `${calculatedAvgMatch}%`, { duration: 0.25 });
    if (resumeNumRef.current && topResumeScore > 0) countUp(resumeNumRef.current, `${topResumeScore}`, { duration: 0.25 });
  }, [totalApps, displayInterviews, calculatedAvgMatch, topResumeScore]);

  // Animate activity chart bars when range, view, or applications change
  useEffect(() => {
    if (isReducedMotion() || chartView !== 'bar') return;
    const bars = document.querySelectorAll('.activity-chart-bar');
    if (bars.length > 0) {
      gsap.fromTo(
        bars,
        { scaleY: 0 },
        { scaleY: 1, duration: 0.22, stagger: 0.02, ease: 'power2.out', transformOrigin: 'bottom' }
      );
    }
  }, [dateRange, chartView, applications.length]);

  // Real display list
  const displayList = applications.slice(0, 5).map((app) => ({
    _id: app._id,
    company: app.company,
    position: app.position,
    matchScore: app.matchScore || (app.jobId?.analysis?.matchScore) || 85,
    status: app.status || 'Applied',
    appliedAt: new Date(app.createdAt || Date.now()).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }),
    badgeColor:
      app.status === 'Interview'
        ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
        : app.status === 'Screening'
        ? 'bg-surface-container text-on-surface-variant'
        : app.status === 'Offer'
        ? 'bg-success-pill-bg text-success-green'
        : 'bg-warning-pill-bg text-warning-amber',
    logoInitial: app.company?.charAt(0).toUpperCase() || 'C',
    logoBg: 'bg-surface-container text-text-primary'
  }));

  const handleTrackSubmit = async (e) => {
    e.preventDefault();
    if (!company || !position) return;
    setSubmitting(true);
    try {
      if (addApplication) {
        await addApplication({
          company,
          position,
          status,
          matchScore: Number(matchScore) || 85
        });
      }
      setToastMessage(`Added ${position} at ${company} to tracking!`);
      setCompany('');
      setPosition('');
      setShowTrackModal(false);
      setTimeout(() => setToastMessage(''), 4000);
    } catch (err) {
      setToastMessage(err.message || 'Failed to add application');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="w-full">
        {/* Toast Alert */}
        {toastMessage && (
          <div className="mb-4 max-w-5xl mx-auto p-3.5 rounded-2xl bg-surface-dark text-white border border-border-subtle shadow-lg flex items-center justify-between text-xs animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-hero-mint text-[18px]">check_circle</span>
              <span className="font-medium">{toastMessage}</span>
            </div>
            <button
              onClick={() => setToastMessage('')}
              className="text-text-tertiary hover:text-white"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            DESKTOP VIEW (careercopilot_main_dashboard)
            Visible on md screens and up (hidden on mobile)
        ════════════════════════════════════════════════════════════════════ */}
        <div className="hidden md:flex flex-col w-full space-y-space-lg pb-space-xl">
          {/* Top Hero Bar & Actions */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="font-headline-lg text-headline-lg text-text-primary tracking-tight">
                  {getGreeting()}, {userName} 👋
                </h1>
              </div>
              <p className="font-body-base text-body-base text-text-secondary">
                Here's your job search overview and real-time algorithmic telemetry.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-space-sm">
              {/* Date Filter Segmented Control */}
              <SegmentedControl
                options={[
                  { value: '7d', label: '7 days' },
                  { value: '30d', label: '30 days' },
                  { value: '3m', label: '3 months' },
                  { value: '1y', label: '1 year' }
                ]}
                value={dateRange}
                onChange={setDateRange}
                size="sm"
                ariaLabel="Filter date range"
              />

              {/* Quick CTA Button */}
              <button
                onClick={() => setShowTrackModal(true)}
                className="bg-surface-dark hover:bg-primary-container text-on-primary font-body-medium text-body-medium px-4 py-2 rounded-full flex items-center gap-1.5 transition-all shadow-sm cursor-pointer active:scale-95"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
                <span>Track Application</span>
              </button>
            </div>
          </div>

          {/* Metric Stat Cards (4-up Bento Row) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-lg">
            {/* Stat 1: Applications (Dark Pod + Mint Sparkline) */}
            <div className="anim-card bg-surface-container-lowest rounded-2xl p-space-md flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-300 border border-border-subtle">
              <div className="space-y-space-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-text-primary">
                      <span className="material-symbols-outlined text-[18px]">send</span>
                    </div>
                    <span className="font-title-sm text-title-sm text-text-secondary">Applications</span>
                  </div>
                  <span className="bg-surface-container text-text-secondary font-caption text-caption px-2 py-0.5 rounded-full font-medium">
                    {dateRange} sync
                  </span>
                </div>
                <div className="flex items-baseline justify-between pt-1">
                  <div className="flex items-baseline gap-2">
                    <span ref={appsNumRef} className="font-metric-display text-metric-display text-text-primary tabular-nums">
                      {totalApps}
                    </span>
                    {totalApps > 0 && (
                      <span className="bg-success-pill-bg text-success-green font-label-pill text-label-pill px-2 py-0.5 rounded-full font-semibold">
                        Live
                      </span>
                    )}
                  </div>
                  <span className="font-caption text-caption text-text-tertiary">
                    {totalApps > 0 ? 'Active flow' : 'No entries'}
                  </span>
                </div>
              </div>

              {/* Chart Dock 1 */}
              <div className="mt-4 bg-surface-dark rounded-xl p-3 h-24 flex flex-col justify-between relative overflow-hidden group">
                <div className="flex items-center justify-between z-10">
                  <span className="font-caption text-caption text-on-primary-container">Velocity curve</span>
                  <span className="font-caption text-caption text-hero-mint font-semibold tabular-nums">
                    {totalApps > 0 ? `${(totalApps / (dateRange === '7d' ? 1 : 4)).toFixed(1)} / wk` : '0 / wk'}
                  </span>
                </div>
                {totalApps > 0 ? (
                  <svg className="w-full h-12 overflow-visible" fill="none" preserveAspectRatio="none" viewBox="0 0 200 50">
                    <path
                      d={`M0,${50 - (activityBuckets[0]?.count || 0) * 10} Q50,${45 - (activityBuckets[1]?.count || 0) * 10} 100,${35 - (activityBuckets[Math.floor(activityBuckets.length / 2)]?.count || 0) * 10} T200,${20 - (activityBuckets[activityBuckets.length - 1]?.count || 0) * 10}`}
                      fill="none"
                      stroke="#5FE6C9"
                      strokeLinecap="round"
                      strokeWidth="2.5"
                    />
                    <circle cx="200" cy="20" fill="#5FE6C9" r="3.5" />
                  </svg>
                ) : (
                  <div className="h-10 flex items-center justify-center">
                    <span className="text-[11px] text-on-primary-container/60">Awaiting tracked submissions</span>
                  </div>
                )}
                <div className="flex justify-between items-center z-10 text-[10px] text-on-primary-container tabular-nums">
                  <span>Start</span>
                  <span className="text-hero-mint font-medium">Now</span>
                </div>
              </div>
            </div>

            {/* Stat 2: Interviews (Dark Navy + White Translucent Bars) */}
            <div className="anim-card bg-surface-container-lowest rounded-2xl p-space-md flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-300 border border-border-subtle">
              <div className="space-y-space-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-text-primary">
                      <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                    </div>
                    <span className="font-title-sm text-title-sm text-text-secondary">Interviews</span>
                  </div>
                  <span className={`${displayInterviews > 0 ? 'bg-success-pill-bg text-success-green' : 'bg-surface-container text-text-tertiary'} font-caption text-caption px-2 py-0.5 rounded-full font-medium`}>
                    {displayInterviews > 0 ? 'Active Loop' : 'Idle'}
                  </span>
                </div>
                <div className="flex items-baseline justify-between pt-1">
                  <div className="flex items-baseline gap-2">
                    <span ref={interviewsNumRef} className="font-metric-display text-metric-display text-text-primary tabular-nums">
                      {displayInterviews}
                    </span>
                    {displayInterviews > 0 && (
                      <span className="bg-success-pill-bg text-success-green font-label-pill text-label-pill px-2 py-0.5 rounded-full font-semibold">
                        In Progress
                      </span>
                    )}
                  </div>
                  <span className="font-caption text-caption text-text-tertiary">
                    {totalApps > 0 ? `${((displayInterviews / totalApps) * 100).toFixed(0)}% conversion` : 'No stages'}
                  </span>
                </div>
              </div>

              {/* Chart Dock 2 */}
              <div className="mt-4 bg-surface-dark rounded-xl p-3 h-24 flex items-end justify-between gap-1.5 relative overflow-hidden">
                <div className="absolute top-2.5 left-3 right-3 flex justify-between text-[11px] text-on-primary-container">
                  <span>Stage breakdown</span>
                  <span className="text-on-primary font-medium">{displayInterviews > 0 ? `${displayInterviews} scheduled` : '0 pending'}</span>
                </div>
                {displayInterviews > 0 ? (
                  <>
                    <div className="flex-1 bg-white/20 hover:bg-white/40 h-6 rounded-t transition-all"></div>
                    <div className="flex-1 bg-white/30 hover:bg-white/50 h-9 rounded-t transition-all"></div>
                    <div className="flex-1 bg-white/50 hover:bg-white/70 h-11 rounded-t transition-all"></div>
                    <div className="flex-1 bg-hero-mint h-14 rounded-t relative shadow-sm"></div>
                    <div className="flex-1 bg-white/40 hover:bg-white/60 h-8 rounded-t transition-all"></div>
                  </>
                ) : (
                  <div className="w-full h-8 flex items-center justify-center">
                    <span className="text-[11px] text-on-primary-container/60">Move stage to Interview</span>
                  </div>
                )}
              </div>
            </div>

            {/* Stat 3: Average Match (Periwinkle Indigo + White Curve & Tooltip) */}
            <div className="anim-card bg-surface-container-lowest rounded-2xl p-space-md flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-300 border border-border-subtle">
              <div className="space-y-space-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-text-primary">
                      <span className="material-symbols-outlined text-[18px]">tune</span>
                    </div>
                    <span className="font-title-sm text-title-sm text-text-secondary">Average Match</span>
                  </div>
                  <span className="bg-tertiary-fixed text-on-tertiary-fixed-variant font-caption text-caption px-2 py-0.5 rounded-full font-medium">
                    {jobs.length > 0 ? `${jobs.length} roles` : 'Awaiting jobs'}
                  </span>
                </div>
                <div className="flex items-baseline justify-between pt-1">
                  <div className="flex items-baseline gap-2">
                    <span ref={matchNumRef} className="font-metric-display text-metric-display text-text-primary tabular-nums">
                      {calculatedAvgMatch > 0 ? `${calculatedAvgMatch}%` : '—'}
                    </span>
                  </div>
                  <span className="font-caption text-caption text-text-tertiary">
                    {calculatedAvgMatch >= 75 ? 'Strong alignment' : calculatedAvgMatch > 0 ? 'Moderate' : 'No data'}
                  </span>
                </div>
              </div>

              {/* Chart Dock 3: Indigo Panel */}
              <div className="mt-4 rounded-xl p-3 h-24 flex flex-col justify-between relative overflow-hidden shadow-sm" style={{ background: '#6C6CF5' }}>
                <div className="flex items-center justify-between z-10 text-white/80 text-[11px]">
                  <span>Algorithmic alignment</span>
                  {calculatedAvgMatch > 0 && (
                    <div className="bg-white text-text-primary font-label-pill text-[10px] px-2 py-0.5 rounded-full shadow-md font-bold">
                      {calculatedAvgMatch}% Fit
                    </div>
                  )}
                </div>
                {calculatedAvgMatch > 0 ? (
                  <svg className="w-full h-11" fill="none" viewBox="0 0 160 40">
                    <path d="M0,32 C30,30 50,18 80,18 C110,18 125,6 160,8" stroke="#ffffff" strokeLinecap="round" strokeWidth="2.5" />
                    <circle cx="160" cy="8" fill="#ffffff" r="3" />
                  </svg>
                ) : (
                  <div className="h-10 flex items-center justify-center text-center">
                    <span className="text-[11px] text-white/80">Analyze target jobs to score fit</span>
                  </div>
                )}
              </div>
            </div>

            {/* Stat 4: Resume Score (Solid Mint + Crisp Rounded Bars) */}
            <div className="anim-card bg-surface-container-lowest rounded-2xl p-space-md flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-300 border border-border-subtle">
              <div className="space-y-space-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-text-primary">
                      <span className="material-symbols-outlined text-[18px]">verified</span>
                    </div>
                    <span className="font-title-sm text-title-sm text-text-secondary">Resume Score</span>
                  </div>
                  <span className="bg-surface-container text-text-primary font-caption text-caption px-2 py-0.5 rounded-full font-medium">
                    {resumes.length > 0 ? `${resumes.length} parsed` : 'Unranked'}
                  </span>
                </div>
                <div className="flex items-baseline justify-between pt-1">
                  <div className="flex items-baseline gap-2">
                    <span ref={resumeNumRef} className="font-metric-display text-metric-display text-text-primary tabular-nums">
                      {topResumeScore > 0 ? topResumeScore : '—'}
                      {topResumeScore > 0 && <span className="text-title-sm text-text-secondary font-normal">/100</span>}
                    </span>
                  </div>
                  <span className="font-caption text-caption text-text-tertiary">
                    {topResumeScore >= 80 ? 'ATS Optimized' : topResumeScore > 0 ? 'Needs tuning' : 'No resume'}
                  </span>
                </div>
              </div>

              {/* Chart Dock 4: Solid Mint Panel */}
              <div className="mt-4 rounded-xl p-3 h-24 flex flex-col justify-between p-3 relative overflow-hidden shadow-sm" style={{ background: '#5FE6C9' }}>
                <div className="flex justify-between items-center text-[11px] text-surface-dark font-medium">
                  <span>ATS Benchmark</span>
                  {topResumeScore > 0 && (
                    <span className="bg-white/80 backdrop-blur-sm text-surface-dark px-1.5 py-0.5 rounded font-bold text-[10px]">
                      {topResumeScore}% score
                    </span>
                  )}
                </div>
                {topResumeScore > 0 ? (
                  <div className="flex items-end justify-between gap-1.5 h-10">
                    <div className="flex-1 bg-surface-dark/20 h-4 rounded-t"></div>
                    <div className="flex-1 bg-surface-dark/30 h-7 rounded-t"></div>
                    <div className="flex-1 bg-surface-dark/40 h-6 rounded-t"></div>
                    <div className="flex-1 bg-surface-dark/60 h-8 rounded-t"></div>
                    <div className="flex-1 bg-surface-dark h-10 rounded-t shadow-sm"></div>
                  </div>
                ) : (
                  <div className="h-10 flex items-center justify-center text-center">
                    <span className="text-[11px] text-surface-dark/80 font-medium">Upload resume to calculate</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Bento Grid Split: 8 cols (Chart + Table) / 4 cols (Funnel + AI Card) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
            {/* LEFT COLUMN (8 cols / ~66%) */}
            <div className="lg:col-span-8 flex flex-col space-y-space-lg">
              {/* Primary Activity Chart Card */}
              <div className="anim-card bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm border border-border-subtle">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md mb-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-label-pill text-label-pill text-text-tertiary uppercase tracking-wider">
                        Pipeline Flow
                      </span>
                      {totalApps > 0 && <span className="w-1.5 h-1.5 rounded-full bg-success-green animate-pulse"></span>}
                    </div>
                    <div className="flex items-baseline gap-3 mt-1">
                      <h2 className="font-headline-md text-headline-md text-text-primary tracking-tight">
                        Application Activity
                      </h2>
                      <span className="font-title-sm text-title-sm text-text-secondary tabular-nums">
                        {totalApps} Total Applications
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-space-sm self-start sm:self-center">
                    {/* Segmented Chart Type Switcher */}
                    <SegmentedControl
                      options={[
                        { value: 'bar', label: 'Bar', icon: 'bar_chart' },
                        { value: 'line', label: 'Curve', icon: 'show_chart' }
                      ]}
                      value={chartView}
                      onChange={setChartView}
                      size="sm"
                      ariaLabel="Chart view mode"
                    />
                    <div className="h-4 w-px bg-surface-container"></div>

                    {/* Range Selection */}
                    <div className="flex items-center gap-1">
                      {['1W', '1M', '3M', 'YTD'].map((r) => (
                        <button
                          key={r}
                          onClick={() => setDateRange(r === '1W' ? '7d' : r === '1M' ? '30d' : r === '3M' ? '3m' : '1y')}
                          className={`px-2.5 py-1 text-caption rounded-full font-medium transition-all cursor-pointer ${
                            (r === '1M' && dateRange === '30d') ||
                            (r === '1W' && dateRange === '7d') ||
                            (r === '3M' && dateRange === '3m') ||
                            (r === 'YTD' && dateRange === '1y')
                              ? 'bg-surface-dark text-on-primary shadow-xs'
                              : 'text-text-secondary hover:text-text-primary'
                          }`}
                          type="button"
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Dynamic Chart Canvas */}
                <div className="relative w-full pt-4 pb-2">
                  {totalApps === 0 ? (
                    <div className="h-60 w-full flex flex-col items-center justify-center p-6 text-center border-2 border-dashed border-border-subtle rounded-xl bg-surface-container-low/30">
                      <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-text-secondary mb-3">
                        <span className="material-symbols-outlined text-2xl">bar_chart</span>
                      </div>
                      <p className="font-title-sm text-text-primary mb-1 font-semibold">No Application Activity Yet</p>
                      <p className="font-caption text-text-secondary max-w-sm mb-4 text-xs">
                        Start tracking your job submissions to dynamically visualize application velocity, response cycles, and pipeline progression.
                      </p>
                      <button
                        onClick={() => setShowTrackModal(true)}
                        className="px-4 py-2 rounded-full bg-surface-dark hover:bg-primary-container text-on-primary font-label-pill text-xs transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm">add</span>
                        Track First Application
                      </button>
                    </div>
                  ) : chartView === 'bar' ? (
                    <div className="relative h-60 w-full flex items-end justify-between gap-2 sm:gap-3 px-2 pt-6">
                      {/* Background horizontal lines */}
                      <div className="absolute inset-x-0 top-6 bottom-8 flex flex-col justify-between pointer-events-none opacity-40">
                        <div className="w-full h-px bg-surface-container"></div>
                        <div className="w-full h-px bg-surface-container"></div>
                        <div className="w-full h-px bg-surface-container"></div>
                        <div className="w-full h-px bg-surface-container"></div>
                      </div>

                      {/* Dynamic Bar Columns */}
                      {activityBuckets.map((bucket, idx) => {
                        const heightPx = bucket.count > 0 ? Math.max(Math.round((bucket.count / maxBucketCount) * 160), 24) : 8;
                        const isHighest = bucket.count === maxBucketCount && bucket.count > 0;
                        return (
                          <div key={idx} className="flex-1 flex flex-col items-center gap-2 z-10 group cursor-pointer relative">
                            {/* Hover Tooltip */}
                            <div className="absolute -top-9 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none bg-surface-dark text-on-primary px-2 py-1 rounded text-[10px] whitespace-nowrap shadow-md z-30">
                              {bucket.count} apps · {bucket.label}
                            </div>
                            <div
                              className={`activity-chart-bar w-full max-w-[42px] rounded-t-lg transition-all origin-bottom ${
                                isHighest
                                  ? 'shadow-sm'
                                  : bucket.count > 0
                                  ? 'bg-surface-container hover:bg-surface-variant'
                                  : 'bg-surface-container-low hover:bg-surface-container'
                              }`}
                              style={{
                                height: `${heightPx}px`,
                                background: isHighest ? 'linear-gradient(180deg, #5FE6C9 0%, #7CF0D6 100%)' : undefined
                              }}
                            >
                              {isHighest && <div className="h-1.5 bg-white/40 rounded-t-lg"></div>}
                            </div>
                            <span className={`font-caption text-[11px] truncate max-w-full ${isHighest ? 'text-text-primary font-semibold' : 'text-text-tertiary group-hover:text-text-primary'}`}>
                              {bucket.shortDay || bucket.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="relative h-60 w-full flex items-center justify-center pt-6 px-2">
                      <svg className="w-full h-44 overflow-visible" viewBox="0 0 700 160" fill="none">
                        <defs>
                          <linearGradient id="curveGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#7CF0D6" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="#7CF0D6" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        {(() => {
                          const points = activityBuckets.map((b, i) => {
                            const x = 30 + (i / (activityBuckets.length - 1)) * 640;
                            const y = 140 - (b.count / maxBucketCount) * 110;
                            return { x, y };
                          });
                          const pathStr = points.reduce((acc, p, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`, '');
                          const areaStr = `${pathStr} L ${points[points.length - 1].x} 150 L ${points[0].x} 150 Z`;
                          return (
                            <>
                              <path d={areaStr} fill="url(#curveGradient)" />
                              <path d={pathStr} stroke="#5FE6C9" strokeWidth="3" fill="none" strokeLinecap="round" />
                              {points.map((p, i) => (
                                <circle key={i} cx={p.x} cy={p.y} r="4" fill="#14151A" stroke="#5FE6C9" strokeWidth="2" />
                              ))}
                            </>
                          );
                        })()}
                      </svg>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Applications Table Card */}
              <div className="anim-card bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm border border-border-subtle">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <h3 className="font-title-sm text-title-sm text-text-primary">Recent Applications</h3>
                    <span className="bg-surface-container text-text-secondary font-label-pill text-[11px] px-2 py-0.5 rounded-full font-semibold">
                      {totalApps > 0 ? `${totalApps} Active` : '0 Active'}
                    </span>
                  </div>
                  <button
                    onClick={() => navigate('/applications')}
                    className="font-body-medium text-body-medium text-text-secondary hover:text-text-primary flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>View all in Kanban</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </button>
                </div>

                {displayList.length === 0 ? (
                  <div className="p-8 text-center border-2 border-dashed border-border-subtle rounded-xl bg-surface-container-low/20">
                    <p className="font-body-base text-text-secondary text-xs mb-3">
                      No applications currently tracked. Click below to add an application or analyze a job.
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => setShowTrackModal(true)}
                        className="px-3.5 py-1.5 rounded-full bg-surface-dark text-on-primary font-label-pill text-xs shadow-sm cursor-pointer hover:bg-primary-container"
                      >
                        + Track Application
                      </button>
                      <button
                        onClick={() => navigate('/jobs/analyze')}
                        className="px-3.5 py-1.5 rounded-full bg-surface-container text-text-primary font-label-pill text-xs hover:bg-surface-container-high transition-colors cursor-pointer"
                      >
                        Analyze Job
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="overflow-x-auto -mx-space-lg px-space-lg">
                    <table className="w-full text-left border-collapse min-w-[620px]">
                      <thead>
                        <tr className="text-text-tertiary font-label-pill text-label-pill uppercase tracking-wider">
                          <th className="pb-3 font-semibold">Company &amp; Position</th>
                          <th className="pb-3 font-semibold">ATS Match</th>
                          <th className="pb-3 font-semibold">Pipeline Stage</th>
                          <th className="pb-3 font-semibold">Applied</th>
                          <th className="pb-3 text-right font-semibold">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y-0">
                        {displayList.map((row) => (
                          <tr
                            key={row._id}
                            onClick={() => navigate('/applications')}
                            className="group hover:bg-surface-container-low transition-colors rounded-xl cursor-pointer"
                          >
                            <td className="py-3.5 pr-4 rounded-l-xl">
                              <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl ${row.logoBg} flex items-center justify-center font-title-sm font-bold shadow-xs flex-shrink-0`}>
                                  {row.logoInitial}
                                </div>
                                <div className="min-w-0">
                                  <div className="font-title-sm text-title-sm text-text-primary font-semibold truncate">
                                    {row.company}
                                  </div>
                                  <div className="font-caption text-caption text-text-secondary truncate">
                                    {row.position}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-3">
                              <span className="bg-success-pill-bg text-success-green font-label-pill text-label-pill px-2.5 py-1 rounded-full inline-flex items-center gap-1 font-semibold">
                                ✓ {row.matchScore}% Match
                              </span>
                            </td>
                            <td className="py-3.5 px-3">
                              <span className={`${row.badgeColor} font-label-pill text-label-pill px-2.5 py-1 rounded-full font-semibold`}>
                                {row.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-3 font-caption text-caption text-text-secondary tabular-nums">
                              {row.appliedAt}
                            </td>
                            <td className="py-3.5 pl-3 text-right rounded-r-xl">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate('/applications');
                                }}
                                className="p-1.5 text-text-secondary hover:text-text-primary hover:bg-surface-container rounded-lg transition-colors cursor-pointer"
                                type="button"
                                title="Inspect Application"
                              >
                                <span className="material-symbols-outlined text-[18px]">more_horiz</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN (4 cols / ~34%) */}
            <div className="lg:col-span-4 flex flex-col space-y-space-lg">
              {/* Application Pipeline Funnel Card */}
              <div className="anim-card bg-surface-dark text-on-primary rounded-2xl p-space-lg shadow-sm flex flex-col justify-between space-y-space-md border border-slate-800">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-label-pill text-label-pill text-on-primary-container uppercase tracking-wider">
                      Conversion Telemetry
                    </span>
                    <h3 className="font-title-sm text-title-sm text-on-primary mt-0.5">Pipeline Funnel</h3>
                  </div>
                  <span className="bg-primary-container text-hero-mint font-label-pill text-label-pill px-2.5 py-1 rounded-full tabular-nums font-semibold">
                    {totalNodes} Total Nodes
                  </span>
                </div>

                {/* Stage Progress Breakdown */}
                <div className="space-y-3.5 pt-1">
                  {/* Stage 1: Saved */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-caption text-on-surface-variant text-[13px]">
                      <span className="text-on-primary font-medium">1. Saved Roles</span>
                      <span className="text-on-primary font-bold tabular-nums">{savedCount}</span>
                    </div>
                    <div className="w-full h-2 bg-primary-container rounded-full overflow-hidden">
                      <div className="anim-graph h-full bg-white/40 rounded-full transition-all" style={{ width: totalNodes > 0 ? `${Math.max((savedCount / totalNodes) * 100, 4)}%` : '0%' }}></div>
                    </div>
                  </div>
                  {/* Stage 2: Applied */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-caption text-on-surface-variant text-[13px]">
                      <span className="text-on-primary font-medium">2. Applications Sent</span>
                      <span className="text-on-primary font-bold tabular-nums">{appliedCount}</span>
                    </div>
                    <div className="w-full h-2 bg-primary-container rounded-full overflow-hidden">
                      <div className="anim-graph h-full bg-white/60 rounded-full transition-all" style={{ width: totalNodes > 0 ? `${Math.max((appliedCount / totalNodes) * 100, 4)}%` : '0%' }}></div>
                    </div>
                  </div>
                  {/* Stage 3: Screening */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-caption text-on-surface-variant text-[13px]">
                      <span className="text-on-primary font-medium">3. Recruiter Screening</span>
                      <span className="text-on-primary font-bold tabular-nums">{screenCount}</span>
                    </div>
                    <div className="w-full h-2 bg-primary-container rounded-full overflow-hidden">
                      <div className="anim-graph h-full bg-hero-mint/80 rounded-full transition-all" style={{ width: totalNodes > 0 ? `${Math.max((screenCount / totalNodes) * 100, 4)}%` : '0%' }}></div>
                    </div>
                  </div>
                  {/* Stage 4: Interview */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-caption text-on-surface-variant text-[13px]">
                      <span className="text-on-primary font-medium">4. Tech &amp; Panel Interviews</span>
                      <span className="text-on-primary font-bold tabular-nums">{loopCount}</span>
                    </div>
                    <div className="w-full h-2 bg-primary-container rounded-full overflow-hidden">
                      <div className="anim-graph h-full bg-hero-mint rounded-full transition-all" style={{ width: totalNodes > 0 ? `${Math.max((loopCount / totalNodes) * 100, 4)}%` : '0%' }}></div>
                    </div>
                  </div>
                  {/* Stage 5: Offer */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-caption text-on-surface-variant text-[13px]">
                      <span className="text-on-primary font-medium">5. Final Offers</span>
                      <span className="text-hero-mint font-bold tabular-nums">{offerCount}</span>
                    </div>
                    <div className="w-full h-2 bg-primary-container rounded-full overflow-hidden">
                      <div className="anim-graph h-full bg-success-green rounded-full shadow-sm transition-all" style={{ width: totalNodes > 0 ? `${Math.max((offerCount / totalNodes) * 100, 4)}%` : '0%' }}></div>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-on-primary-container">
                  <span>Overall conversion rate</span>
                  <span className="text-hero-mint font-semibold tabular-nums">
                    {totalNodes > 0 ? `${winRate}% offer rate` : '0.0% (awaiting applications)'}
                  </span>
                </div>
              </div>

              {/* Signature AI Recommendation Gradient Card */}
              <div
                className="anim-card rounded-2xl p-space-lg relative overflow-hidden shadow-sm flex flex-col justify-between"
                style={{
                  background: 'linear-gradient(135deg, #7CF0D6 0%, #6C6CF5 100%)',
                  minHeight: '340px'
                }}
              >
                {/* Glowing ambient element */}
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/20 rounded-full blur-2xl pointer-events-none"></div>

                {/* Top Header & Icon */}
                <div className="relative z-10 flex items-start justify-between">
                  <div className="inline-flex items-center gap-1.5 bg-surface-dark/15 backdrop-blur-md px-3 py-1 rounded-full text-surface-dark font-label-pill text-label-pill font-bold">
                    <span>✦</span>
                    <span>AI Copilot Intelligence</span>
                  </div>
                  {/* Geometric 3D Flower/Petal Accent SVG */}
                  <div className="w-12 h-12 flex items-center justify-center opacity-90">
                    <svg className="w-10 h-10 transform rotate-12" fill="none" viewBox="0 0 60 60">
                      <circle cx="30" cy="15" fill="#14151A" fillOpacity="0.15" r="10" />
                      <circle cx="45" cy="30" fill="#14151A" fillOpacity="0.15" r="10" />
                      <circle cx="30" cy="45" fill="#14151A" fillOpacity="0.15" r="10" />
                      <circle cx="15" cy="30" fill="#14151A" fillOpacity="0.15" r="10" />
                      <circle cx="30" cy="30" fill="#14151A" fillOpacity="0.4" r="8" />
                    </svg>
                  </div>
                </div>

                {/* Core Prompt & Recommendation */}
                <div className="relative z-10 my-4 space-y-3">
                  <h4 className="font-title-sm text-title-sm text-surface-dark font-bold tracking-tight leading-snug">
                    {missingSkills.length > 0 ? 'Targeted Skill Optimization' : 'Personalized Calibration'}
                  </h4>
                  <p className="font-body-base text-[13px] text-surface-dark/90 leading-relaxed">
                    {missingSkills.length > 0 ? (
                      <>
                        Based on your analyzed target jobs, addressing requirement gaps in{' '}
                        <span className="font-semibold text-surface-dark">{missingSkills.slice(0, 2).join(' and ')}</span> will directly elevate your ATS compatibility and interview conversion velocity.
                      </>
                    ) : (
                      <>
                        Analyze job descriptions with CareerCopilot to unlock AI-powered skill deficit alerts, keyword calibration, and tailored interview prep prompts.
                      </>
                    )}
                  </p>

                  {/* Missing Skills Tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {missingSkills.length > 0 ? (
                      missingSkills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="anim-badge bg-surface-dark/10 backdrop-blur-sm text-surface-dark font-label-pill text-[11px] px-2.5 py-0.5 rounded-full font-semibold"
                        >
                          + {skill}
                        </span>
                      ))
                    ) : (
                      <>
                        <span className="anim-badge bg-surface-dark/10 backdrop-blur-sm text-surface-dark font-label-pill text-[11px] px-2.5 py-0.5 rounded-full font-semibold">
                          ✦ Smart Keyword Matching
                        </span>
                        <span className="anim-badge bg-surface-dark/10 backdrop-blur-sm text-surface-dark font-label-pill text-[11px] px-2.5 py-0.5 rounded-full font-semibold">
                          ✦ ATS Optimization
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Grounded CTA Near-Black Pill Button */}
                <div className="relative z-10 pt-2">
                  <button
                    onClick={() => navigate('/jobs/analyze')}
                    className="w-full bg-surface-dark hover:bg-primary-container text-on-primary font-body-medium text-body-medium py-3 px-4 rounded-full flex items-center justify-center gap-2 shadow-md transition-all group cursor-pointer active:scale-98"
                    type="button"
                  >
                    <span className="text-hero-mint">✦</span>
                    <span>{missingSkills.length > 0 ? 'View Skill Gap Analysis' : 'Analyze Target Job'}</span>
                    <span className="material-symbols-outlined text-[18px] group-hover:translate-x-0.5 transition-transform">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
            MOBILE VIEW (careercopilot_mobile_dashboard)
            Visible on < md screens (hidden on desktop)
        ════════════════════════════════════════════════════════════════════ */}
        <div className="md:hidden flex flex-col w-full space-y-space-lg pb-12">
          {/* Header Greeting Section */}
          <div className="flex flex-col space-y-space-xs">
            <div className="flex items-center justify-between">
              <h1 className="font-headline-hero-mobile text-headline-hero-mobile text-text-primary tracking-tight">
                {getGreeting()}, {userName} <span className="inline-block transform hover:rotate-12 transition-transform duration-200">👋</span>
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-success-pill-bg text-success-green font-label-pill text-[10px] tracking-wide">
                <span className="w-1.5 h-1.5 rounded-full bg-success-green mr-1.5 animate-pulse"></span>
                Live Telemetry
              </span>
            </div>
            <p className="font-body-base text-body-base text-text-secondary">
              Here's your job search overview and real-time algorithmic telemetry.
            </p>
          </div>

          {/* Quick Actions & Filters Bar */}
          <div className="flex items-center justify-between gap-space-sm overflow-x-auto pb-1">
            <button
              onClick={() => setShowTrackModal(true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 h-9 rounded-full bg-surface-dark text-on-primary font-label-pill text-label-pill shadow-sm shrink-0 active:scale-95 transition-transform cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Track Application</span>
            </button>
            <div className="flex items-center bg-surface-container-high p-1 rounded-full shrink-0">
              {['7d', '30d', '3m', '1y'].map((key) => (
                <button
                  key={key}
                  onClick={() => setDateRange(key)}
                  className={`px-2.5 py-1 rounded-full font-label-pill text-[11px] transition-colors cursor-pointer ${
                    dateRange === key
                      ? 'bg-surface-dark text-on-primary shadow-sm font-semibold'
                      : 'text-text-secondary'
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>

          {/* 2x2 Metric Cards Grid */}
          <div className="grid grid-cols-2 gap-space-sm">
            {/* Card 1: Applications */}
            <div className="bg-surface-light rounded-[20px] p-space-sm shadow-sm flex flex-col justify-between space-y-3 border border-border-subtle">
              <div className="flex items-center justify-between">
                <div className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[16px]">send</span>
                </div>
                {totalApps > 0 && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-success-pill-bg text-success-green font-label-pill text-[10px]">
                    Live
                  </span>
                )}
              </div>
              <div>
                <span className="font-caption text-caption text-text-secondary block">Applications</span>
                <span className="font-metric-display text-metric-display text-text-primary leading-tight">
                  {totalApps}
                </span>
              </div>
              {/* Pod: Navy + Mint Sparkline */}
              <div className="bg-surface-dark rounded-xl p-2 h-11 flex items-end justify-center">
                {totalApps > 0 ? (
                  <svg className="w-full h-7 overflow-visible" fill="none" viewBox="0 0 100 30">
                    <path d="M0 24 Q 25 15, 50 18 T 100 8" stroke="#5FE6C9" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"></path>
                    <circle cx="100" cy="8" fill="#5FE6C9" r="3"></circle>
                  </svg>
                ) : (
                  <span className="text-[10px] text-on-primary-container/60">No entries yet</span>
                )}
              </div>
            </div>

            {/* Card 2: Interviews */}
            <div className="bg-surface-light rounded-[20px] p-space-sm shadow-sm flex flex-col justify-between space-y-3 border border-border-subtle">
              <div className="flex items-center justify-between">
                <div className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[16px]">videocam</span>
                </div>
                {displayInterviews > 0 && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-success-pill-bg text-success-green font-label-pill text-[10px]">
                    Active
                  </span>
                )}
              </div>
              <div>
                <span className="font-caption text-caption text-text-secondary block">Interviews</span>
                <span className="font-metric-display text-metric-display text-text-primary leading-tight">
                  {displayInterviews}
                </span>
              </div>
              {/* Pod: Navy + Opacity Bars */}
              <div className="bg-surface-dark rounded-xl px-3 py-1.5 h-11 flex items-end justify-between gap-1.5">
                {displayInterviews > 0 ? (
                  <>
                    <div className="w-2.5 h-3.5 bg-white/20 rounded-sm"></div>
                    <div className="w-2.5 h-5 bg-white/40 rounded-sm"></div>
                    <div className="w-2.5 h-4 bg-white/30 rounded-sm"></div>
                    <div className="w-2.5 h-7 bg-white/70 rounded-sm"></div>
                    <div className="w-2.5 h-8 bg-hero-mint rounded-sm"></div>
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-[10px] text-on-primary-container/60">0 scheduled</span>
                  </div>
                )}
              </div>
            </div>

            {/* Card 3: Average Match */}
            <div className="bg-surface-light rounded-[20px] p-space-sm shadow-sm flex flex-col justify-between space-y-3 border border-border-subtle">
              <div className="flex items-center justify-between">
                <div className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[16px]">target</span>
                </div>
                {calculatedAvgMatch > 0 && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-success-pill-bg text-success-green font-label-pill text-[10px]">
                    Target
                  </span>
                )}
              </div>
              <div>
                <span className="font-caption text-caption text-text-secondary block">Avg. Match</span>
                <span className="font-metric-display text-metric-display text-text-primary leading-tight">
                  {calculatedAvgMatch > 0 ? `${calculatedAvgMatch}%` : '—'}
                </span>
              </div>
              {/* Pod: Solid Periwinkle + White Line */}
              <div className="bg-[#6C6CF5] rounded-xl p-2 h-11 flex items-center justify-center">
                {calculatedAvgMatch > 0 ? (
                  <svg className="w-full h-7 overflow-visible" fill="none" viewBox="0 0 100 30">
                    <path d="M0 20 C 20 22, 35 12, 50 16 S 80 8, 100 6" stroke="#FFFFFF" strokeLinecap="round" strokeWidth="2.5"></path>
                    <circle cx="100" cy="6" fill="#FFFFFF" r="3"></circle>
                  </svg>
                ) : (
                  <span className="text-[10px] text-white/80">No jobs scored</span>
                )}
              </div>
            </div>

            {/* Card 4: Resume Score */}
            <div className="bg-surface-light rounded-[20px] p-space-sm shadow-sm flex flex-col justify-between space-y-3 border border-border-subtle">
              <div className="flex items-center justify-between">
                <div className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                </div>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-surface-container-high text-text-primary font-label-pill text-[10px]">
                  {topResumeScore > 0 ? 'Optima' : 'Idle'}
                </span>
              </div>
              <div>
                <span className="font-caption text-caption text-text-secondary block">Resume Score</span>
                <span className="font-metric-display text-metric-display text-text-primary leading-tight">
                  {topResumeScore > 0 ? topResumeScore : '—'}{topResumeScore > 0 && <span className="text-xs font-normal text-text-secondary">/100</span>}
                </span>
              </div>
              {/* Pod: Solid Mint + White Bars */}
              <div className="bg-hero-mint rounded-xl px-3 py-1.5 h-11 flex items-center justify-center">
                {topResumeScore > 0 ? (
                  <div className="w-full flex items-end justify-between gap-1.5 h-full">
                    <div className="w-2.5 h-4 bg-surface-dark/20 rounded-sm"></div>
                    <div className="w-2.5 h-5 bg-surface-dark/30 rounded-sm"></div>
                    <div className="w-2.5 h-6 bg-surface-dark/50 rounded-sm"></div>
                    <div className="w-2.5 h-7 bg-surface-dark/70 rounded-sm"></div>
                    <div className="w-2.5 h-8 bg-surface-dark rounded-sm"></div>
                  </div>
                ) : (
                  <span className="text-[10px] text-surface-dark/80 font-medium">Upload resume</span>
                )}
              </div>
            </div>
          </div>

          {/* AI Copilot Recommendation Card */}
          <div
            className="rounded-[20px] p-space-md relative overflow-hidden shadow-sm border border-border-subtle"
            style={{ background: 'linear-gradient(135deg, #7CF0D6 0%, #6C6CF5 100%)' }}
          >
            <div className="absolute -top-12 -right-12 w-36 h-36 bg-white/20 rounded-full blur-2xl pointer-events-none"></div>
            <div className="relative z-10 flex flex-col space-y-3">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-dark/20 backdrop-blur-md text-surface-light font-label-pill text-[10px] tracking-wide">
                  <span>✦</span>
                  <span>AI RECOMMENDATION</span>
                </div>
                <span className="text-surface-light/80 font-caption text-[11px]">Real-time telemetry</span>
              </div>
              <div>
                <h3 className="font-title-sm text-title-sm text-on-primary font-bold">
                  {missingSkills.length > 0 ? 'Targeted Skill Optimization' : 'Personalized Calibration'}
                </h3>
                <p className="font-body-base text-caption text-on-primary/90 mt-1 leading-relaxed">
                  {missingSkills.length > 0 ? (
                    <>
                      Target roles indicate requirement gaps in <strong className="text-white">{missingSkills.slice(0, 2).join(' and ')}</strong>. Closing these will boost match scores and callback speed.
                    </>
                  ) : (
                    <>
                      Analyze target job descriptions with CareerCopilot to reveal competency alignments, missing requirements, and algorithmic suggestions.
                    </>
                  )}
                </p>
              </div>
              {/* Tag Pills */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {missingSkills.length > 0 ? (
                  missingSkills.map((skill, idx) => (
                    <span key={idx} className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface-light/95 text-text-primary font-label-pill text-[11px] shadow-sm">
                      <span className="text-success-green font-bold mr-1">+</span> {skill}
                    </span>
                  ))
                ) : (
                  <>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface-light/95 text-text-primary font-label-pill text-[11px] shadow-sm">
                      ✦ Smart Calibration
                    </span>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface-light/95 text-text-primary font-label-pill text-[11px] shadow-sm">
                      ✦ ATS Alignment
                    </span>
                  </>
                )}
              </div>
              {/* Action CTA */}
              <button
                onClick={() => navigate('/jobs/analyze')}
                className="w-full h-10 rounded-full bg-surface-dark text-on-primary font-label-pill text-label-pill flex items-center justify-center gap-1.5 shadow-md active:scale-98 transition-transform mt-1 cursor-pointer"
              >
                <span>{missingSkills.length > 0 ? 'View Skill Gap Analysis' : 'Analyze Target Job'}</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          </div>

          {/* Application Activity Graph Section */}
          <div className="bg-surface-light rounded-[20px] p-space-md shadow-sm space-y-space-md border border-border-subtle">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-caption text-caption text-text-secondary uppercase tracking-wider block text-[10px]">
                  Pacing &amp; Output
                </span>
                <h2 className="font-title-sm text-title-sm text-text-primary">Submission Velocity</h2>
              </div>
              <div className="flex items-center gap-1 text-text-secondary">
                <span className="text-[11px] font-label-pill bg-surface-container px-2 py-0.5 rounded-full text-text-primary">
                  {dateRange} sync
                </span>
              </div>
            </div>

            {/* Dynamic SVG Bar Chart */}
            <div className="pt-2">
              {totalApps === 0 ? (
                <div className="py-6 text-center border border-dashed border-border-subtle rounded-xl bg-surface-container-low/30">
                  <p className="font-caption text-text-secondary text-xs">No submission data yet</p>
                </div>
              ) : (
                <div className="h-28 flex items-end justify-between gap-1.5 px-1">
                  {activityBuckets.slice(-7).map((bucket, idx) => {
                    const heightPx = bucket.count > 0 ? Math.max(Math.round((bucket.count / maxBucketCount) * 80), 16) : 6;
                    const isHighest = bucket.count === maxBucketCount && bucket.count > 0;
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1 group">
                        <div
                          className={`w-full rounded-t-md transition-all ${isHighest ? 'bg-hero-mint' : bucket.count > 0 ? 'bg-surface-container' : 'bg-surface-container-low'}`}
                          style={{ height: `${heightPx}px` }}
                        ></div>
                        <span className={`font-caption text-[10px] ${isHighest ? 'font-bold text-text-primary' : 'text-text-secondary'}`}>
                          {bucket.shortDay || bucket.label.slice(0, 3)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Pipeline Funnel Progression */}
          <div className="bg-surface-light rounded-[20px] p-space-md shadow-sm space-y-space-md border border-border-subtle">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-caption text-caption text-text-secondary uppercase tracking-wider block text-[10px]">
                  Conversion Ratio
                </span>
                <h2 className="font-title-sm text-title-sm text-text-primary">Pipeline Progression</h2>
              </div>
              <span className="font-label-pill text-caption text-success-green font-semibold">
                {totalNodes > 0 ? `${winRate}% Win Rate` : '0.0% Win Rate'}
              </span>
            </div>

            {/* Segmented Progression Track */}
            <div className="space-y-2">
              <div className="w-full h-3 rounded-full bg-surface-container flex overflow-hidden p-0.5">
                <div className="h-full bg-text-tertiary rounded-l-full transition-all" style={{ width: totalNodes > 0 ? `${(savedCount / totalNodes) * 100}%` : '0%' }} title="Saved"></div>
                <div className="h-full bg-text-primary transition-all" style={{ width: totalNodes > 0 ? `${(appliedCount / totalNodes) * 100}%` : '0%' }} title="Applied"></div>
                <div className="h-full bg-tertiary-fixed-dim transition-all" style={{ width: totalNodes > 0 ? `${(screenCount / totalNodes) * 100}%` : '0%' }} title="Screening"></div>
                <div className="h-full bg-[#6C6CF5] transition-all" style={{ width: totalNodes > 0 ? `${(loopCount / totalNodes) * 100}%` : '0%' }} title="Interview"></div>
                <div className="h-full bg-hero-mint rounded-r-full transition-all" style={{ width: totalNodes > 0 ? `${(offerCount / totalNodes) * 100}%` : '0%' }} title="Offers"></div>
              </div>
              <div className="grid grid-cols-5 gap-1 pt-1 text-center">
                <div className="flex flex-col items-center">
                  <span className="font-metric-display text-[15px] text-text-secondary">{savedCount}</span>
                  <span className="font-caption text-[10px] text-text-secondary">Saved</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-metric-display text-[15px] text-text-primary font-bold">{appliedCount}</span>
                  <span className="font-caption text-[10px] text-text-primary font-medium">Applied</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-metric-display text-[15px] text-text-primary">{screenCount}</span>
                  <span className="font-caption text-[10px] text-text-secondary">Screen</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-metric-display text-[15px] text-[#6C6CF5] font-bold">{loopCount}</span>
                  <span className="font-caption text-[10px] text-text-secondary">Loop</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-metric-display text-[15px] text-secondary font-bold">{offerCount}</span>
                  <span className="font-caption text-[10px] text-secondary font-semibold">Offer</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Applications List Section */}
          <div className="space-y-space-sm">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-title-sm text-title-sm text-text-primary">Active Opportunities</h2>
              <button
                onClick={() => navigate('/applications')}
                className="font-label-pill text-[12px] text-text-secondary hover:text-text-primary flex items-center cursor-pointer"
              >
                See All ({totalApps}) <span className="material-symbols-outlined text-[14px] ml-0.5">chevron_right</span>
              </button>
            </div>

            {/* List Stack */}
            {displayList.length === 0 ? (
              <div className="p-6 text-center border border-dashed border-border-subtle rounded-2xl bg-surface-container-low/30">
                <p className="font-caption text-text-secondary text-xs mb-2">No applications tracked yet</p>
                <button
                  onClick={() => setShowTrackModal(true)}
                  className="px-3.5 py-1.5 rounded-full bg-surface-dark text-on-primary font-label-pill text-xs shadow-sm cursor-pointer"
                >
                  + Track Application
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {displayList.slice(0, 3).map((item) => (
                  <div
                    key={item._id}
                    onClick={() => navigate('/applications')}
                    className="bg-surface-light rounded-[20px] p-space-sm shadow-sm active:bg-surface-container-low transition-colors flex items-center justify-between border border-border-subtle cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-11 h-11 rounded-2xl ${item.logoBg} flex items-center justify-center font-headline-md font-bold text-sm shrink-0 shadow-xs`}>
                        {item.logoInitial}
                      </div>
                      <div className="min-w-0 flex flex-col">
                        <span className="font-title-sm text-[14px] text-text-primary truncate font-semibold">
                          {item.position}
                        </span>
                        <span className="font-caption text-caption text-text-secondary truncate">
                          {item.company}
                        </span>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-success-pill-bg text-success-green font-label-pill text-[10px] font-semibold">
                            ✓ {item.matchScore}% Match
                          </span>
                          <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full ${item.badgeColor} font-label-pill text-[10px] font-semibold`}>
                            {item.status}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button className="w-8 h-8 rounded-full flex items-center justify-center text-text-tertiary hover:text-text-primary shrink-0">
                      <span className="material-symbols-outlined text-[20px]">chevron_right</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>


        {/* ════════════════════════════════════════════════════════════════════
            QUICK TRACK APPLICATION MODAL
        ════════════════════════════════════════════════════════════════════ */}
        {showTrackModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-border-subtle relative">
              <button
                onClick={() => setShowTrackModal(false)}
                className="absolute top-5 right-5 p-1.5 rounded-full text-text-tertiary hover:text-text-primary hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>

              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-2xl bg-surface-dark text-on-primary flex items-center justify-center shadow-sm">
                  <span className="material-symbols-outlined text-hero-mint text-[22px]">send</span>
                </div>
                <div>
                  <h3 className="font-title-sm text-title-sm text-text-primary font-bold">Track Application</h3>
                  <p className="font-caption text-caption text-text-secondary">Add an opportunity to your intelligence pipeline</p>
                </div>
              </div>

              <form onSubmit={handleTrackSubmit} className="space-y-4">
                <div>
                  <label className="block font-label-pill text-caption text-text-secondary mb-1">Company</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Google, Stripe, Airbnb"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-border-subtle font-body-base text-sm text-text-primary focus:outline-none focus:border-hero-mint transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-label-pill text-caption text-text-secondary mb-1">Position / Role</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Staff Frontend Architect"
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-border-subtle font-body-base text-sm text-text-primary focus:outline-none focus:border-hero-mint transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-label-pill text-caption text-text-secondary mb-1">Stage</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-border-subtle font-body-base text-sm text-text-primary focus:outline-none focus:border-hero-mint transition-colors"
                    >
                      <option value="Saved">Saved</option>
                      <option value="Applied">Applied</option>
                      <option value="Screening">Screening</option>
                      <option value="Interview">Interview</option>
                      <option value="Offer">Offer</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-label-pill text-caption text-text-secondary mb-1">Match Score (%)</label>
                    <input
                      type="number"
                      min="50"
                      max="100"
                      value={matchScore}
                      onChange={(e) => setMatchScore(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-border-subtle font-body-base text-sm text-text-primary focus:outline-none focus:border-hero-mint transition-colors"
                    />
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowTrackModal(false)}
                    className="px-4 py-2 rounded-full font-label-pill text-caption text-text-secondary hover:bg-surface-container transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-surface-dark hover:bg-primary-container text-on-primary font-label-pill text-caption px-5 py-2 rounded-full flex items-center gap-1.5 shadow-md active:scale-95 transition-all disabled:opacity-50"
                  >
                    {submitting ? 'Saving...' : 'Add to Pipeline'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default Dashboard;
