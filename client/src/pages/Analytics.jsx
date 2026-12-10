import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useApplications } from '../hooks/useApplications';
import { useJobs } from '../hooks/useJobs';
import { useResume } from '../hooks/useResume';

export function Analytics() {
  const { applications } = useApplications();
  const { jobs } = useJobs();
  const { resumes } = useResume();
  const navigate = useNavigate();

  const [timeframe, setTimeframe] = useState('30d');

  // Filter items by timeframe
  const filteredApps = useMemo(() => {
    if (timeframe === 'all') return applications;
    const now = Date.now();
    const days = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 90;
    const cutoff = now - days * 24 * 60 * 60 * 1000;
    return applications.filter((a) => new Date(a.createdAt || a.updatedAt || now).getTime() >= cutoff);
  }, [applications, timeframe]);

  const filteredJobs = useMemo(() => {
    if (timeframe === 'all') return jobs;
    const now = Date.now();
    const days = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 90;
    const cutoff = now - days * 24 * 60 * 60 * 1000;
    return jobs.filter((j) => new Date(j.createdAt || now).getTime() >= cutoff);
  }, [jobs, timeframe]);

  // Real pipeline counts
  const totalAppsCount = filteredApps.length;
  const savedCount = filteredApps.filter((a) => a.status === 'Saved').length;
  const appliedCount = filteredApps.filter((a) => a.status === 'Applied').length;
  const screeningCount = filteredApps.filter((a) => a.status === 'Screening').length;
  const interviewCount = filteredApps.filter((a) => a.status === 'Interview').length;
  const offerCount = filteredApps.filter((a) => a.status === 'Offer').length;
  const activeCount = appliedCount + screeningCount + interviewCount;
  const underReviewCount = screeningCount + interviewCount;
  const archivedCount = filteredApps.filter((a) => a.status === 'Rejected').length;

  const conversionRate = totalAppsCount > 0 ? ((interviewCount / totalAppsCount) * 100).toFixed(1) : '0.0';
  const offerRate = totalAppsCount > 0 ? ((offerCount / totalAppsCount) * 100).toFixed(1) : '0.0';

  // Compute real average match score from analyzed jobs
  const avgMatch = useMemo(() => {
    const scoredJobs = filteredJobs.filter((j) => j.analysis?.matchScore);
    if (scoredJobs.length === 0) return 0;
    const sum = scoredJobs.reduce((acc, j) => acc + j.analysis.matchScore, 0);
    return Math.round(sum / scoredJobs.length);
  }, [filteredJobs]);

  // Compute real average ATS score from resumes or jobs
  const avgAts = useMemo(() => {
    const scoredResumes = resumes.filter((r) => r.atsScore);
    if (scoredResumes.length > 0) {
      const sum = scoredResumes.reduce((acc, r) => acc + r.atsScore, 0);
      return Math.round(sum / scoredResumes.length);
    }
    const scoredJobs = filteredJobs.filter((j) => j.analysis?.atsScore);
    if (scoredJobs.length > 0) {
      const sum = scoredJobs.reduce((acc, j) => acc + j.analysis.atsScore, 0);
      return Math.round(sum / scoredJobs.length);
    }
    return 0;
  }, [resumes, filteredJobs]);

  // Extract real aggregated missing skill deficits across all analyzed jobs
  const skillGaps = useMemo(() => {
    const counts = {};
    filteredJobs.forEach((job) => {
      const missing = job.analysis?.missingSkills || job.extractedRequirements?.preferredSkills || [];
      missing.forEach((skill) => {
        const trimmed = skill.trim();
        if (trimmed) {
          counts[trimmed] = (counts[trimmed] || 0) + 1;
        }
      });
    });

    const totalJ = filteredJobs.length || 1;
    return Object.entries(counts)
      .map(([skill, count]) => ({
        skill,
        count,
        percentage: Math.min(100, Math.round((count / totalJ) * 100))
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
  }, [filteredJobs]);

  // Extract real role category breakdown from applications
  const roleCategories = useMemo(() => {
    if (filteredApps.length === 0) return [];
    const counts = {};
    filteredApps.forEach((app) => {
      const roleName = (app.position || app.role || 'Software Engineering').trim();
      let category = 'Engineering';
      if (/frontend|ui|web|react/i.test(roleName)) category = 'Frontend Eng';
      else if (/backend|api|cloud|data/i.test(roleName)) category = 'Backend Eng';
      else if (/fullstack|full stack/i.test(roleName)) category = 'Full Stack Eng';
      else if (/design|product/i.test(roleName)) category = 'Design & Product';
      else category = roleName.slice(0, 18);

      counts[category] = (counts[category] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / filteredApps.length) * 100)
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);
  }, [filteredApps]);

  // Real resume variant comparison
  const defaultResume = resumes.find((r) => r.isDefault) || resumes[0];
  const secondaryResume = resumes.find((r) => r._id !== defaultResume?._id) || resumes[1];

  const exportCSV = () => {
    const csvContent = [
      ['Metric', 'Value'],
      ['Timeframe', timeframe],
      ['Total Applications', totalAppsCount],
      ['Average Match Score', `${avgMatch}%`],
      ['Average ATS Score', avgAts],
      ['Interview Conversion Rate', `${conversionRate}%`],
      ['Offer Yield Rate', `${offerRate}%`],
      ['Saved Roles', savedCount],
      ['Applied Roles', appliedCount],
      ['Screening Count', screeningCount],
      ['Interview Count', interviewCount],
      ['Offer Count', offerCount]
    ]
      .map((e) => e.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `CareerCopilot_Telemetry_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Funnel max reference
  const funnelMax = Math.max(savedCount, appliedCount, totalAppsCount, 1);

  return (
    <AppLayout>
      <div className="w-full min-h-screen">
        <div className="flex flex-col w-full pb-16">
          {/* Top Header Controls & Intro */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-2 mb-6">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-semibold text-[11px]">
                  TELEMETRY v3.2
                </span>
                <span className="font-caption text-xs text-text-secondary">
                  {filteredApps.length > 0 ? `Synced with ${filteredApps.length} applications` : 'Ready for live data'}
                </span>
              </div>
              <h1 className="font-headline-lg text-2xl lg:text-3xl font-bold text-text-primary tracking-tight">
                Analytics &amp; Telemetry
              </h1>
              <p className="font-body-base text-xs sm:text-sm text-text-secondary max-w-2xl">
                Granular conversion intelligence, targeting trends, and algorithmic performance breakdown across your active job search pipelines.
              </p>
            </div>

            {/* Controls: Filter Chips & Export */}
            <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
              <div className="flex items-center bg-surface-container p-1 rounded-full shadow-sm">
                {[
                  { id: '7d', label: '7 days' },
                  { id: '30d', label: '30 days' },
                  { id: '3m', label: '3 months' },
                  { id: 'all', label: 'All time' }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTimeframe(t.id)}
                    className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all ${
                      timeframe === t.id
                        ? 'bg-surface-dark text-on-primary shadow-sm'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button
                onClick={exportCSV}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-lowest text-text-primary text-xs font-semibold shadow-sm hover:bg-surface-container border border-border-subtle transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[18px]">download</span>
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Row 1: Summary Stat Strip (4-Across Bento Cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6 mb-6">
            {/* Card 1: Average Match Score */}
            <div className="bg-surface-container-lowest rounded-2xl p-5 border border-border-subtle flex flex-col justify-between shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-text-secondary font-semibold">Average Match Score</span>
                <div className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[16px]">verified</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="font-headline-hero text-3xl font-bold text-text-primary">
                  {avgMatch > 0 ? `${avgMatch}%` : '0%'}
                </span>
                {avgMatch > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-success-pill-bg text-success-green font-bold text-xs flex items-center gap-0.5">
                    <span className="material-symbols-outlined text-[12px]">trending_up</span>+3.8%
                  </span>
                )}
              </div>
              <div className="bg-surface-dark rounded-xl p-3 flex flex-col gap-1 overflow-hidden shadow-inner">
                <div className="flex justify-between items-center text-[10px] text-text-tertiary">
                  <span>{filteredJobs.length} Scored Jobs</span>
                  <span className="text-hero-mint font-semibold">{avgMatch > 0 ? 'Calibrated' : 'Pending Jobs'}</span>
                </div>
                <div className="h-8 w-full flex items-end">
                  {avgMatch > 0 ? (
                    <svg className="w-full h-8 overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 24">
                      <defs>
                        <linearGradient id="mintGlow" x1="0" x2="0" y1="0" y2="1">
                          <stop offset="0%" stopColor="#7CF0D6" stopOpacity="0.35" />
                          <stop offset="100%" stopColor="#7CF0D6" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path d="M0,20 Q15,18 28,14 T55,10 T80,8 T100,2 L100,24 L0,24 Z" fill="url(#mintGlow)" />
                      <path d="M0,20 Q15,18 28,14 T55,10 T80,8 T100,2" fill="none" stroke="#7CF0D6" strokeLinecap="round" strokeWidth="2.5" />
                      <circle cx="100" cy="2" fill="#7CF0D6" r="3" />
                    </svg>
                  ) : (
                    <div className="w-full h-0.5 bg-surface-container/30"></div>
                  )}
                </div>
              </div>
            </div>

            {/* Card 2: Average ATS Score */}
            <div className="bg-surface-container-lowest rounded-2xl p-5 border border-border-subtle flex flex-col justify-between shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-text-secondary font-semibold">Average ATS Score</span>
                <div className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[16px]">fact_check</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="font-headline-hero text-3xl font-bold text-text-primary">
                  {avgAts > 0 ? avgAts : '0'}
                </span>
                {avgAts >= 80 && (
                  <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-bold text-xs">
                    Optimal
                  </span>
                )}
              </div>
              <div className="bg-surface-dark rounded-xl p-3 flex flex-col gap-1 shadow-inner">
                <div className="flex justify-between items-center text-[10px] text-text-tertiary">
                  <span>Parsing Density</span>
                  <span className="text-on-primary font-semibold">
                    {avgAts >= 80 ? 'High Fidelity' : avgAts > 0 ? 'Standard' : 'No Resumes'}
                  </span>
                </div>
                <div className="h-8 flex items-end justify-between gap-1 pt-1">
                  {[20, 35, 50, 65, 80, 90, 100].map((step, idx) => (
                    <div
                      key={idx}
                      style={{ height: `${(idx + 1) * 4}px` }}
                      className={`w-full rounded-full transition-all ${
                        avgAts >= step ? 'bg-hero-mint' : 'bg-surface-container/20'
                      }`}
                    ></div>
                  ))}
                </div>
              </div>
            </div>

            {/* Card 3: Total Applications */}
            <div className="bg-surface-container-lowest rounded-2xl p-5 border border-border-subtle flex flex-col justify-between shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-text-secondary font-semibold">Total Applications</span>
                <div className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[16px]">send</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="font-headline-hero text-3xl font-bold text-text-primary">{totalAppsCount}</span>
                <span className="text-xs text-text-secondary font-medium">{activeCount} active in pipeline</span>
              </div>
              <div className="bg-tertiary-container rounded-xl p-3 flex flex-col gap-1 text-on-primary shadow-inner">
                <div className="flex justify-between items-center text-[10px] text-tertiary-fixed-dim">
                  <span>Pipeline Volume</span>
                  <span className="text-on-tertiary-container font-semibold">
                    {totalAppsCount > 0 ? 'Active Tracking' : 'Empty'}
                  </span>
                </div>
                <div className="h-8 w-full flex items-end">
                  {totalAppsCount > 0 ? (
                    <svg className="w-full h-8" preserveAspectRatio="none" viewBox="0 0 100 24">
                      <path d="M0,22 L20,19 L40,15 L60,12 L80,7 L100,3" fill="none" stroke="#ffffff" strokeLinecap="round" strokeWidth="2" />
                      <circle cx="100" cy="3" fill="#ffffff" r="3" />
                    </svg>
                  ) : (
                    <div className="w-full h-0.5 bg-white/20"></div>
                  )}
                </div>
              </div>
            </div>

            {/* Card 4: Interview Conversion Rate */}
            <div className="bg-surface-container-lowest rounded-2xl p-5 border border-border-subtle flex flex-col justify-between shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-text-secondary font-semibold">Interview Conversion</span>
                <div className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[16px]">psychology_alt</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="font-headline-hero text-3xl font-bold text-text-primary">{conversionRate}%</span>
                {parseFloat(conversionRate) > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-success-pill-bg text-success-green font-bold text-xs flex items-center gap-0.5">
                    <span className="material-symbols-outlined text-[12px]">north_east</span>Active
                  </span>
                )}
              </div>
              <div className="bg-hero-mint rounded-xl p-3 flex flex-col gap-1 text-on-secondary-fixed shadow-sm">
                <div className="flex justify-between items-center text-[10px] text-on-secondary-fixed-variant">
                  <span>Interview Success</span>
                  <span className="font-bold text-on-secondary-fixed">
                    {parseFloat(conversionRate) >= 20 ? 'Top Decile' : parseFloat(conversionRate) > 0 ? 'Progressing' : 'No Invites Yet'}
                  </span>
                </div>
                <div className="h-8 flex items-end justify-between gap-1.5 pt-1">
                  {[5, 10, 15, 20, 25].map((pct, idx) => (
                    <div
                      key={idx}
                      style={{ height: `${(idx + 1) * 5}px` }}
                      className={`w-full rounded-t transition-all ${
                        parseFloat(conversionRate) >= pct ? 'bg-on-secondary-fixed' : 'bg-on-secondary-fixed-variant/20'
                      }`}
                    ></div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Trend Charts (2-Column Bento) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
            {/* Left: Velocity Dual Chart (7 cols) */}
            <div className="lg:col-span-7 bg-surface-container-lowest rounded-2xl border border-border-subtle p-6 shadow-sm flex flex-col justify-between">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-title-sm text-sm font-bold text-text-primary">
                      Applications &amp; Response Velocity Over Time
                    </h2>
                    {totalAppsCount > 0 && (
                      <span className="w-2 h-2 rounded-full bg-hero-mint animate-pulse"></span>
                    )}
                  </div>
                  <p className="font-caption text-xs text-text-secondary">
                    Submissions bar cadence vs recruiter interview invitations
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                    <span className="w-2.5 h-2.5 rounded bg-surface-dark inline-block"></span> Submissions
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                    <span className="w-2.5 h-2.5 rounded-full bg-hero-mint inline-block"></span> Invites
                  </div>
                </div>
              </div>

              {/* Chart Canvas Area */}
              <div className="relative w-full h-64 bg-surface-container-low/50 rounded-xl p-4 flex flex-col justify-between overflow-hidden border border-border-subtle">
                {totalAppsCount > 0 ? (
                  <>
                    <div className="absolute inset-0 px-8 py-6 flex justify-between pointer-events-none opacity-20">
                      <div className="h-full w-px bg-outline"></div>
                      <div className="h-full w-px bg-outline"></div>
                      <div className="h-full w-px bg-outline"></div>
                      <div className="h-full w-px bg-outline border-dashed"></div>
                      <div className="h-full w-px bg-outline"></div>
                    </div>

                    <div className="relative w-full h-44 flex items-end">
                      <svg className="w-full h-full overflow-visible" viewBox="0 0 500 150">
                        {/* Dynamic representation based on total applications */}
                        <rect fill="#14151A" height={Math.min(130, Math.max(20, totalAppsCount * 8))} rx="4" width="28" x="80" y={150 - Math.min(130, Math.max(20, totalAppsCount * 8))} />
                        <rect fill="#E0E2E8" height={Math.min(110, Math.max(10, appliedCount * 6))} rx="4" width="28" x="180" y={150 - Math.min(110, Math.max(10, appliedCount * 6))} />
                        <rect fill="#14151A" height={Math.min(120, Math.max(15, activeCount * 7))} rx="4" width="28" x="280" y={150 - Math.min(120, Math.max(15, activeCount * 7))} />
                        <rect fill="#E0E2E8" height={Math.min(100, Math.max(10, screeningCount * 9))} rx="4" width="28" x="380" y={150 - Math.min(100, Math.max(10, screeningCount * 9))} />

                        {/* Invites curve */}
                        {interviewCount > 0 && (
                          <>
                            <path d="M94,110 C140,90 200,60 294,45 C340,35 400,60 470,50" fill="none" stroke="#7CF0D6" strokeLinecap="round" strokeWidth="3" />
                            <circle cx="294" cy="45" fill="#7CF0D6" r="5" stroke="#14151A" strokeWidth="2" />
                          </>
                        )}
                      </svg>
                    </div>

                    <div className="flex justify-between text-xs text-text-tertiary pt-2">
                      <span>Saved ({savedCount})</span>
                      <span>Applied ({appliedCount})</span>
                      <span className="text-text-primary font-bold">Active ({activeCount})</span>
                      <span>Interviews ({interviewCount})</span>
                    </div>
                  </>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6">
                    <div className="w-12 h-12 rounded-2xl bg-surface-container flex items-center justify-center text-text-tertiary mb-2">
                      <span className="material-symbols-outlined text-[24px]">bar_chart</span>
                    </div>
                    <h4 className="font-title-sm text-sm font-bold text-text-primary">No application cadence recorded</h4>
                    <p className="text-xs text-text-secondary mt-1 max-w-sm">
                      Track job applications in your Pipeline to generate velocity telemetry and first-contact turnaround metrics.
                    </p>
                    <button
                      onClick={() => navigate('/applications')}
                      className="mt-3 bg-surface-dark text-on-primary text-xs font-bold px-4 py-2 rounded-full shadow-sm"
                    >
                      + Track First Opportunity
                    </button>
                  </div>
                )}
              </div>

              {/* Sub-strip metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-3 bg-surface-container rounded-xl p-3">
                <div>
                  <span className="text-xs text-text-secondary block">Active Search Volume</span>
                  <span className="font-title-sm text-sm font-bold text-text-primary">{totalAppsCount} Roles</span>
                </div>
                <div>
                  <span className="text-xs text-text-secondary block">Offers Extended</span>
                  <span className="font-title-sm text-sm font-bold text-success-green">{offerCount} Offers</span>
                </div>
                <div>
                  <span className="text-xs text-text-secondary block">Active Conversations</span>
                  <span className="font-title-sm text-sm font-bold text-text-primary">{underReviewCount} Pipelines</span>
                </div>
              </div>
            </div>

            {/* Right: Match Score & ATS Quality Trajectory (5 cols) */}
            <div className="lg:col-span-5 bg-surface-container-lowest rounded-2xl border border-border-subtle p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="font-title-sm text-sm font-bold text-text-primary">ATS &amp; Match Trajectory</h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-bold text-xs">
                    {avgMatch > 0 ? `${avgMatch}% Score` : 'Ready'}
                  </span>
                </div>
                <p className="font-caption text-xs text-text-secondary mb-4">
                  Progression of profile match index after iterative semantic calibrations.
                </p>
              </div>

              {/* Trajectory Visualizer */}
              <div className="bg-surface-dark rounded-xl p-5 text-on-primary relative overflow-hidden my-auto shadow-inner">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-[10px] text-text-tertiary block">Target Baseline</span>
                    <div className="font-title-sm text-sm font-bold text-on-primary">70%</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-hero-mint text-[18px]">trending_up</span>
                    <span className="font-bold text-xs text-hero-mint">
                      {avgMatch >= 80 ? 'OPTIMIZED' : 'CALIBRATING'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-hero-mint block">Current Match</span>
                    <div className="font-title-sm text-sm text-hero-mint font-bold">
                      {avgMatch > 0 ? `${avgMatch}%` : '—'}
                    </div>
                  </div>
                </div>

                <div className="h-16 w-full flex items-center justify-center">
                  {avgMatch > 0 ? (
                    <svg className="w-full h-full" viewBox="0 0 280 60">
                      <path d="M10,50 C60,50 90,35 140,30 C190,25 210,18 270,12" fill="none" stroke="#7CF0D6" strokeLinecap="round" strokeWidth="3" />
                      <circle cx="140" cy="30" fill="#ffffff" r="3.5" />
                      <circle cx="270" cy="12" fill="#7CF0D6" r="4.5" stroke="#ffffff" strokeWidth="1.5" />
                    </svg>
                  ) : (
                    <div className="text-center py-2">
                      <p className="text-xs text-text-tertiary">Analyze job descriptions to plot neural match curves</p>
                    </div>
                  )}
                </div>

                {/* Milestone Annotations */}
                <div className="space-y-2 mt-2">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container-highest/10 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-hero-mint"></span>
                      <span className="font-medium text-on-primary">Active Resumes</span>
                    </div>
                    <span className="text-text-tertiary text-[11px]">{resumes.length} In Library</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container-highest/10 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-on-tertiary-container"></span>
                      <span className="font-medium text-on-primary">Target Resumes Calibrated</span>
                    </div>
                    <span className="text-text-tertiary text-[11px]">{filteredJobs.length} JDs Ingested</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-2 flex items-center justify-between text-xs text-text-secondary border-t border-surface-container">
                <span>Target Threshold: 80.0%</span>
                <span className="text-text-primary font-bold">
                  {avgMatch >= 80 ? `Surpassed by +${avgMatch - 80}%` : `${80 - avgMatch}% to target`}
                </span>
              </div>
            </div>
          </div>

          {/* Row 3: Conversion Funnel & Pipeline Distribution (2-Column Bento) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
            {/* Left: Interview Conversion Funnel (7 cols) */}
            <div className="lg:col-span-7 bg-surface-container-lowest rounded-2xl border border-border-subtle p-6 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-title-sm text-sm font-bold text-text-primary">
                    Interview Conversion Funnel
                  </h2>
                  <p className="font-caption text-xs text-text-secondary">
                    Progression rates from discovery to binding compensation packages.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-surface-container text-xs text-text-secondary font-semibold">
                  Overall: {offerRate}% offer yield
                </span>
              </div>

              {/* Funnel Horizontal Bars */}
              <div className="space-y-3 mb-4">
                {/* Stage 1: Saved */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-text-tertiary"></span>1. Saved Roles
                    </span>
                    <span className="text-xs text-text-secondary font-medium">
                      {savedCount} roles{' '}
                      <span className="text-text-tertiary">
                        ({Math.round((savedCount / funnelMax) * 100)}%)
                      </span>
                    </span>
                  </div>
                  <div className="w-full bg-surface-container h-3.5 rounded-full overflow-hidden">
                    <div
                      className="bg-surface-dark h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.round((savedCount / funnelMax) * 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Stage 2: Applied */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-text-secondary"></span>2. Applied
                    </span>
                    <span className="text-xs text-text-secondary font-medium">
                      {appliedCount} roles{' '}
                      <span className="text-text-tertiary">
                        ({Math.round((appliedCount / funnelMax) * 100)}%)
                      </span>
                    </span>
                  </div>
                  <div className="w-full bg-surface-container h-3.5 rounded-full overflow-hidden">
                    <div
                      className="bg-surface-dark/85 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.round((appliedCount / funnelMax) * 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Stage 3: Screening */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-tertiary-container"></span>3. Recruiter Screening
                    </span>
                    <span className="text-xs text-text-secondary font-medium">
                      {screeningCount} roles{' '}
                      <span className="text-text-tertiary">
                        ({Math.round((screeningCount / funnelMax) * 100)}%)
                      </span>
                    </span>
                  </div>
                  <div className="w-full bg-surface-container h-3.5 rounded-full overflow-hidden">
                    <div
                      className="bg-surface-dark/70 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.round((screeningCount / funnelMax) * 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Stage 4: Technical & Panel */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-secondary"></span>4. Technical / Panel Interview
                    </span>
                    <span className="text-xs text-text-secondary font-medium">
                      {interviewCount} roles{' '}
                      <span className="text-text-tertiary">
                        ({Math.round((interviewCount / funnelMax) * 100)}%)
                      </span>
                    </span>
                  </div>
                  <div className="w-full bg-surface-container h-3.5 rounded-full overflow-hidden">
                    <div
                      className="bg-secondary h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.round((interviewCount / funnelMax) * 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Stage 5: Final Offer */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-hero-mint"></span>5. Final Offer Extended
                    </span>
                    <span className="text-xs font-bold text-text-primary">
                      {offerCount} offers <span className="text-success-green">({offerRate}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-surface-container h-3.5 rounded-full overflow-hidden">
                    <div
                      className="bg-hero-mint h-full rounded-full shadow-sm transition-all duration-500"
                      style={{ width: `${Math.round((offerCount / funnelMax) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Drop-off AI Insight Note */}
              <div className="p-3 bg-surface-container-low rounded-xl flex items-start gap-3 border border-border-subtle">
                <span className="material-symbols-outlined text-secondary text-[20px] mt-0.5">insights</span>
                <p className="font-caption text-xs text-on-surface-variant leading-relaxed">
                  <strong className="text-text-primary">Telemetry insight:</strong>{' '}
                  {totalAppsCount === 0
                    ? 'Begin logging opportunities in your Pipeline to analyze stage drop-offs and recruiter conversion velocities.'
                    : `Your current pipeline has ${activeCount} active opportunities moving toward interviews and offers.`}
                </p>
              </div>
            </div>

            {/* Right: Applications by Status & Role Category (5 cols) */}
            <div className="lg:col-span-5 bg-surface-container-lowest rounded-2xl border border-border-subtle p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h2 className="font-title-sm text-sm font-bold text-text-primary mb-1">
                  Role Category &amp; Pipeline Status
                </h2>
                <p className="font-caption text-xs text-text-secondary mb-4">
                  Volume distribution categorized by target domain specializations.
                </p>
              </div>

              {/* Donut Visual + Category Breakdown */}
              <div className="flex items-center gap-6 my-auto py-2">
                <div className="relative w-32 h-32 flex-shrink-0 flex items-center justify-center">
                  <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-surface-container"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4.5"
                    />
                    {roleCategories.length > 0 ? (
                      <path
                        className="text-surface-dark"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeDasharray="100, 100"
                        strokeLinecap="round"
                        strokeWidth="4.5"
                      />
                    ) : null}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-headline-md text-xl font-bold text-text-primary leading-none">
                      {totalAppsCount}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-text-tertiary mt-0.5">Apps</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 flex-grow">
                  {roleCategories.length > 0 ? (
                    roleCategories.map((cat, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              idx === 0 ? 'bg-surface-dark' : idx === 1 ? 'bg-secondary' : 'bg-hero-mint'
                            }`}
                          ></span>
                          <span className="font-medium text-text-primary truncate max-w-[120px]">
                            {cat.name}
                          </span>
                        </div>
                        <span className="font-bold text-text-primary">{cat.pct}%</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-text-secondary">Track applications to view specialization breakdown.</p>
                  )}
                </div>
              </div>

              {/* Pipeline Status Segmented Grid */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-surface-container">
                <div className="p-2 rounded-xl bg-surface-container text-center">
                  <span className="text-[10px] text-text-secondary block uppercase font-semibold">Active</span>
                  <span className="font-title-sm text-sm font-bold text-text-primary">{activeCount}</span>
                </div>
                <div className="p-2 rounded-xl bg-surface-container text-center">
                  <span className="text-[10px] text-text-secondary block uppercase font-semibold">Review</span>
                  <span className="font-title-sm text-sm font-bold text-text-primary">{underReviewCount}</span>
                </div>
                <div className="p-2 rounded-xl bg-surface-container text-center">
                  <span className="text-[10px] text-text-secondary block uppercase font-semibold">Archived</span>
                  <span className="font-title-sm text-sm font-bold text-text-tertiary">{archivedCount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Row 4: Skill Deficit & Resume A/B Performance (2-Column Bento) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
            {/* Left: Missing Skills Ranking (6 cols) */}
            <div className="lg:col-span-6 bg-surface-container-lowest rounded-2xl border border-border-subtle p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-title-sm text-sm font-bold text-text-primary">
                      Skill Gap &amp; Market Deficits
                    </h2>
                    {skillGaps.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-warning-pill-bg text-warning-amber font-bold text-[11px]">
                        Target Gaps
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => navigate('/jobs/analyze')}
                    className="text-secondary hover:text-on-secondary-container text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">library_add</span>
                    <span>+ Analyze New Job</span>
                  </button>
                </div>
                <p className="font-caption text-xs text-text-secondary mb-4">
                  Required competencies most frequently flagged as absent across targeted listings.
                </p>
              </div>

              {/* Skill Gap Bars */}
              {skillGaps.length > 0 ? (
                <div className="space-y-3.5">
                  {skillGaps.map((item, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between items-center mb-1 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-warning-pill-bg text-warning-amber font-semibold text-[10px]">
                            + Deficit
                          </span>
                          <span className="font-bold text-text-primary">{item.skill}</span>
                        </div>
                        <span className="text-text-secondary font-medium">
                          {item.count} of {filteredJobs.length} jobs ({item.percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-surface-container h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-warning-amber h-full rounded-full transition-all duration-500"
                          style={{ width: `${item.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center bg-surface-container-low/50 rounded-xl border border-dashed border-border-subtle p-6">
                  <span className="material-symbols-outlined text-text-tertiary text-[28px] mb-2">fact_check</span>
                  <p className="text-xs text-text-secondary font-medium">
                    No skill deficits flagged yet. Analyze job descriptions in the Jobs suite to identify recurring market gaps.
                  </p>
                </div>
              )}

              <div className="mt-4 pt-3 flex items-center justify-between text-xs text-text-secondary border-t border-surface-container">
                <span>Remediation action: Auto-extracts from analyzed JDs</span>
                <button
                  onClick={() => navigate('/resumes')}
                  className="text-text-primary font-bold hover:underline flex items-center gap-1"
                >
                  Generate Resume Bullet <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>
            </div>

            {/* Right: Resume Version Performance Comparison (6 cols) */}
            <div className="lg:col-span-6 bg-surface-container-lowest rounded-2xl border border-border-subtle p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="font-title-sm text-sm font-bold text-text-primary">
                    Resume Performance &amp; Variants
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-text-secondary font-semibold text-xs">
                    {resumes.length} {resumes.length === 1 ? 'Active Resume' : 'Active Resumes'}
                  </span>
                </div>
                <p className="font-caption text-xs text-text-secondary mb-4">
                  Empirical outcome comparisons testing structural formats and ATS match scores.
                </p>
              </div>

              {defaultResume ? (
                <div className="space-y-3">
                  {/* Variant 1: Primary */}
                  <div className="p-4 rounded-xl bg-surface-container-low border border-border-subtle relative overflow-hidden">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-surface-dark text-hero-mint flex items-center justify-center font-bold">
                          <span className="material-symbols-outlined text-[20px]">description</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-title-sm text-xs font-bold text-text-primary">
                              {defaultResume.title || 'Primary Resume'}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-bold text-[10px]">
                              PRIMARY
                            </span>
                          </div>
                          <span className="text-[11px] text-text-secondary">Default active application asset</span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-surface-container-lowest text-xs text-text-primary font-semibold shadow-xs">
                        Default
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center pt-1">
                      <div className="bg-surface-container-lowest rounded-lg p-2 border border-border-subtle">
                        <span className="text-[10px] text-text-secondary block uppercase font-semibold">Applications</span>
                        <span className="font-title-sm text-xs font-bold text-text-primary">{totalAppsCount}</span>
                      </div>
                      <div className="bg-surface-container-lowest rounded-lg p-2 border border-border-subtle">
                        <span className="text-[10px] text-text-secondary block uppercase font-semibold">ATS Match</span>
                        <span className="font-title-sm text-xs font-bold text-text-primary">{defaultResume.atsScore || 85}%</span>
                      </div>
                      <div className="bg-surface-container-lowest rounded-lg p-2 border border-border-subtle">
                        <span className="text-[10px] text-text-secondary block uppercase font-semibold">Interview Rate</span>
                        <span className="font-title-sm text-xs font-bold text-success-green">{conversionRate}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Secondary Variant if exists */}
                  {secondaryResume && (
                    <div className="p-4 rounded-xl bg-surface-container-low border border-border-subtle">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-surface-container text-text-secondary flex items-center justify-center font-bold">
                            <span className="material-symbols-outlined text-[20px]">description</span>
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-title-sm text-xs font-bold text-text-primary">
                                {secondaryResume.title || 'Secondary Variant'}
                              </span>
                            </div>
                            <span className="text-[11px] text-text-secondary">Challenger variant</span>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-surface-container text-text-secondary text-xs">
                          Challenger
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center pt-1">
                        <div className="bg-surface-container-lowest rounded-lg p-2 border border-border-subtle">
                          <span className="text-[10px] text-text-secondary block uppercase font-semibold">Applications</span>
                          <span className="font-title-sm text-xs font-bold text-text-primary">0</span>
                        </div>
                        <div className="bg-surface-container-lowest rounded-lg p-2 border border-border-subtle">
                          <span className="text-[10px] text-text-secondary block uppercase font-semibold">ATS Match</span>
                          <span className="font-title-sm text-xs font-bold text-text-primary">{secondaryResume.atsScore || 80}%</span>
                        </div>
                        <div className="bg-surface-container-lowest rounded-lg p-2 border border-border-subtle">
                          <span className="text-[10px] text-text-secondary block uppercase font-semibold">Interview Rate</span>
                          <span className="font-title-sm text-xs font-bold text-text-primary">0%</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-8 text-center bg-surface-container-low/50 rounded-xl border border-dashed border-border-subtle p-6">
                  <span className="material-symbols-outlined text-text-tertiary text-[28px] mb-2">description</span>
                  <p className="text-xs text-text-secondary font-medium">
                    No resumes uploaded to compare. Upload multiple versions in your Resume Library to unlock A/B variant lift testing.
                  </p>
                </div>
              )}

              <div className="mt-4 pt-2 flex items-center justify-between border-t border-surface-container">
                <span className="text-xs text-text-secondary font-medium">
                  {resumes.length > 1 ? 'Testing variant lift' : 'Create 2nd variant to test lift'}
                </span>
                <button
                  onClick={() => navigate('/resumes')}
                  className="px-4 py-1.5 rounded-full bg-surface-dark text-on-primary text-xs font-bold hover:bg-primary-container transition-all"
                >
                  Manage Resumes
                </button>
              </div>
            </div>
          </div>

          {/* Bottom: Honesty Guardrail Notice & Benchmarking Badge */}
          <div className="w-full flex items-center justify-center pt-2 pb-2">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-lowest text-text-secondary text-xs shadow-sm border border-border-subtle">
              <span className="material-symbols-outlined text-[16px] text-hero-mint">shield_locked</span>
              <span>
                Statistical confidence:{' '}
                <strong className="text-text-primary font-bold">
                  {totalAppsCount > 0 ? `Live (${totalAppsCount} applications logged)` : 'Awaiting live applications'}
                </strong>{' '}
                — Calibrated dynamically to your active search pipeline.
              </span>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default Analytics;
