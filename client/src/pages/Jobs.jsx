import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useJobs } from '../hooks/useJobs';

export function Jobs() {
  const { jobs: realJobs, loading, runJobAnalysis, deleteJob } = useJobs();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState('table'); // 'table' | 'card'
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'high' | 'active' | 'attention'
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('match'); // 'match' | 'date' | 'company'
  const [showQuickDrawer, setShowQuickDrawer] = useState(false);
  const [quickInput, setQuickInput] = useState('');
  const [rawTextMode, setRawTextMode] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  // Map only real jobs from database
  const combinedJobs = useMemo(() => {
    if (!realJobs || realJobs.length === 0) return [];

    return realJobs.map((j, idx) => {
      const title = j.title || 'Untitled Position';
      const company = j.company || 'Unspecified Company';
      const letter = company.charAt(0).toUpperCase();
      const match = j.analysis?.matchScore ?? 0;
      const ats = j.analysis?.atsScore ?? match;
      const skillsMatch = j.analysis?.skillsMatchScore ?? (match > 0 ? Math.round(match * 0.95) : 0);
      const expMatch = j.analysis?.experienceMatchScore ?? match;

      let matchBadgeColor = 'bg-secondary-container text-on-secondary-container';
      let matchLabel = 'Strong Match';
      if (match >= 90) {
        matchLabel = 'High Calibration';
      } else if (match >= 75) {
        matchLabel = 'Moderate Match';
      } else if (match > 0) {
        matchBadgeColor = 'bg-warning-pill-bg text-warning-amber';
        matchLabel = 'Gap Detected';
      } else {
        matchBadgeColor = 'bg-surface-container text-text-tertiary';
        matchLabel = 'Unanalyzed';
      }

      const matching = j.analysis?.matchingSkills && j.analysis.matchingSkills.length > 0
        ? j.analysis.matchingSkills
        : (j.extractedRequirements?.requiredSkills?.slice(0, 5) || []);

      const missing = j.analysis?.missingSkills && j.analysis.missingSkills.length > 0
        ? j.analysis.missingSkills
        : (j.extractedRequirements?.preferredSkills?.slice(0, 3) || []);

      const location = j.location || j.extractedRequirements?.location || 'Remote / Unspecified';
      const targetResume = j.resumeId?.title || 'Active Resume';
      const status = j.status
        ? (j.status.charAt(0).toUpperCase() + j.status.slice(1))
        : (match > 0 ? 'Calibrated Analysis' : 'Ingested');

      return {
        _id: j._id,
        idNum: `#JD-${j._id.slice(-4).toUpperCase()}`,
        title,
        company,
        location,
        letter,
        letterBg: idx % 2 === 0 ? 'bg-surface-dark text-hero-mint' : 'bg-surface-container text-text-primary',
        dateAnalyzed: new Date(j.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        targetResume,
        matchScore: match,
        atsScore: ats,
        skillsMatchScore: skillsMatch,
        experienceScore: expMatch,
        matchLabel,
        matchBadgeColor,
        status,
        statusColor: match >= 80 ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container text-text-secondary',
        statusDot: match >= 80 ? 'bg-secondary' : 'bg-text-tertiary',
        matchingSkills: matching,
        missingSkills: missing,
        deficitNote: missing.length > 0 ? `${missing.slice(0, 2).join(' & ')} detected as key missing keywords.` : (match > 0 ? 'Zero major deficits detected.' : 'Analysis pending.'),
        recommendation: j.analysis?.recommendations?.[0] || (match > 0 ? 'Align your work experience bullets with the extracted core responsibilities.' : 'Run neural analysis to generate keyword adaptation and tailored recommendations.'),
        isStar: match >= 90,
        isReal: true
      };
    });
  }, [realJobs]);

  const [selectedJobId, setSelectedJobId] = useState(null);

  const handleDeleteJob = async (e, id) => {
    e?.stopPropagation?.();
    if (!window.confirm('Are you sure you want to delete this job analysis?')) return;
    try {
      await deleteJob(id);
      if (selectedJobId === id) {
        setSelectedJobId(null);
      }
    } catch (err) {
      console.error('Failed to delete job:', err);
    }
  };

  // Filter and sort jobs
  const filteredJobs = useMemo(() => {
    return combinedJobs.filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.matchingSkills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      if (filterMode === 'high') return job.matchScore >= 80;
      if (filterMode === 'active') return job.status.toLowerCase().includes('interview') || job.status.toLowerCase().includes('applied');
      if (filterMode === 'attention') return job.matchScore < 80;
      return true;
    }).sort((a, b) => {
      if (sortBy === 'match') return b.matchScore - a.matchScore;
      if (sortBy === 'company') return a.company.localeCompare(b.company);
      return 0;
    });
  }, [combinedJobs, searchQuery, filterMode, sortBy]);

  const selectedJob = combinedJobs.find((j) => j._id === selectedJobId) || filteredJobs[0] || combinedJobs[0] || null;

  const handleQuickAnalyze = async (e) => {
    e.preventDefault();
    if (!quickInput.trim() || analyzing) return;
    setAnalyzing(true);
    try {
      const isUrl = quickInput.startsWith('http://') || quickInput.startsWith('https://');
      const title = isUrl ? 'Software Engineer' : quickInput.slice(0, 35) + '...';
      const company = isUrl ? 'Extracted Job' : 'Target Opportunity';

      const newJob = await runJobAnalysis(title, company, quickInput);
      setQuickInput('');
      setShowQuickDrawer(false);
      if (newJob && newJob._id) {
        setSelectedJobId(newJob._id);
      }
    } catch (err) {
      console.error('Job analysis error:', err);
    } finally {
      setAnalyzing(false);
    }
  };

  // Metrics computation
  const avgMatch = useMemo(() => {
    if (combinedJobs.length === 0) return 0;
    const total = combinedJobs.reduce((acc, curr) => acc + curr.matchScore, 0);
    return Math.round(total / combinedJobs.length);
  }, [combinedJobs]);

  const topProspect = useMemo(() => {
    if (combinedJobs.length === 0) return null;
    return combinedJobs.reduce((prev, curr) => (curr.matchScore > prev.matchScore ? curr : prev), combinedJobs[0]);
  }, [combinedJobs]);

  return (
    <AppLayout>
      <div className="w-full min-h-screen">
        {/* ========================================================================= */}
        {/* DESKTOP VIEW (Visible on md & up)                                        */}
        {/* ========================================================================= */}
        <div className="hidden md:flex flex-col w-full space-y-6 pb-16">
          {/* Top Header & View Action Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="font-headline-lg text-2xl lg:text-3xl font-bold text-text-primary tracking-tight">
                  Saved Jobs &amp; Intelligence
                </h1>
                <span className="bg-surface-container text-on-surface-variant font-semibold text-xs px-2.5 py-0.5 rounded-full">
                  {combinedJobs.length} Active {combinedJobs.length === 1 ? 'Analysis' : 'Analyses'}
                </span>
              </div>
              <p className="font-body-base text-sm text-text-secondary max-w-2xl">
                Every job description you've analyzed and scored against your active resumes with neural ATS calibration.
              </p>
            </div>

            {/* Segmented Control & Primary Action */}
            <div className="flex items-center gap-3 self-start md:self-auto flex-wrap sm:flex-nowrap">
              <div className="bg-surface-container p-1 rounded-full flex items-center shadow-sm">
                <button
                  onClick={() => setViewMode('table')}
                  className={`font-semibold text-xs px-4 py-1.5 rounded-full flex items-center gap-1.5 transition-all ${
                    viewMode === 'table' ? 'bg-surface-dark text-on-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'
                  }`}
                  type="button"
                >
                  <span className="material-symbols-outlined text-[18px]">table_rows</span>
                  <span>Table View</span>
                </button>
                <button
                  onClick={() => setViewMode('card')}
                  className={`font-semibold text-xs px-4 py-1.5 rounded-full flex items-center gap-1.5 transition-all ${
                    viewMode === 'card' ? 'bg-surface-dark text-on-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'
                  }`}
                  type="button"
                >
                  <span className="material-symbols-outlined text-[18px]">grid_view</span>
                  <span>Card View</span>
                </button>
              </div>

              <button
                onClick={() => setShowQuickDrawer(!showQuickDrawer)}
                className="bg-surface-dark hover:bg-primary-container text-on-primary font-bold text-xs px-5 py-2.5 rounded-full flex items-center gap-2 shadow-sm transition-all hover:scale-[1.01]"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px] text-hero-mint">add</span>
                <span>Analyze New Job</span>
              </button>
            </div>
          </div>

          {/* Metric Quick Glances */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Stat 1: Overall Match Index */}
            <div className="bg-surface-container-lowest p-5 rounded-2xl border border-border-subtle shadow-sm flex flex-col justify-between space-y-3 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <span className="font-caption text-xs text-text-secondary uppercase font-semibold tracking-wider">
                  Avg ATS Match
                </span>
                <div className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[16px]">verified</span>
                </div>
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-metric-display text-3xl font-bold text-text-primary">
                    {avgMatch > 0 ? `${avgMatch}%` : '0%'}
                  </span>
                  {avgMatch > 0 && (
                    <span className={`font-bold text-xs px-2 py-0.5 rounded-full ${
                      avgMatch >= 80 ? 'bg-success-pill-bg text-success-green' : 'bg-warning-pill-bg text-warning-amber'
                    }`}>
                      {avgMatch >= 80 ? 'Optimal' : 'Needs tuning'}
                    </span>
                  )}
                </div>
                <span className="font-caption text-xs text-text-secondary">
                  {combinedJobs.length > 0 ? `${combinedJobs.length} JDs analyzed` : 'No JDs analyzed yet'}
                </span>
              </div>
              <div className="bg-surface-dark p-2.5 rounded-xl flex items-center justify-between mt-1 text-on-primary">
                <div className="flex items-center gap-2">
                  <span className="inline-block w-2 h-2 rounded-full bg-hero-mint"></span>
                  <span className="font-caption text-xs text-on-primary-container">Active Pipeline</span>
                </div>
                <span className="font-semibold text-xs text-hero-mint">
                  {avgMatch > 0 ? `${combinedJobs.length} Calibrated` : 'Ready'}
                </span>
              </div>
            </div>

            {/* Stat 2: Pipeline Velocity */}
            <div className="bg-surface-container-lowest p-5 rounded-2xl border border-border-subtle shadow-sm flex flex-col justify-between space-y-3 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <span className="font-caption text-xs text-text-secondary uppercase font-semibold tracking-wider">
                  Analyzed Targets
                </span>
                <div className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[16px]">send</span>
                </div>
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-metric-display text-3xl font-bold text-text-primary">{combinedJobs.length}</span>
                  <span className="bg-success-pill-bg text-success-green font-bold text-xs px-2 py-0.5 rounded-full">
                    {combinedJobs.length > 0 ? 'Active' : 'Empty'}
                  </span>
                </div>
                <span className="font-caption text-xs text-text-secondary">Total position models</span>
              </div>
              <div className="bg-secondary-container/40 p-2.5 rounded-xl flex items-center justify-between mt-1">
                <span className="font-caption text-xs text-on-secondary-container font-semibold">
                  {combinedJobs.filter((j) => j.matchScore >= 80).length} High Match
                </span>
                <span className="material-symbols-outlined text-secondary text-[16px]">trending_up</span>
              </div>
            </div>

            {/* Stat 3: Highest Scoring Pipeline */}
            <div className="bg-surface-container-lowest p-5 rounded-2xl border border-border-subtle shadow-sm flex flex-col justify-between space-y-3 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <span className="font-caption text-xs text-text-secondary uppercase font-semibold tracking-wider">
                  Top Prospect
                </span>
                <div className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[16px]">star</span>
                </div>
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-metric-display text-3xl font-bold text-text-primary">
                    {topProspect ? `${topProspect.matchScore}%` : '—'}
                  </span>
                  {topProspect && (
                    <span className="bg-success-pill-bg text-success-green font-bold text-xs px-2 py-0.5 rounded-full">
                      {topProspect.company}
                    </span>
                  )}
                </div>
                <span className="font-caption text-xs text-text-secondary truncate">
                  {topProspect ? topProspect.title : 'Awaiting job ingestion'}
                </span>
              </div>
              <div className="bg-surface-dark p-2.5 rounded-xl flex items-center justify-between mt-1 text-on-primary">
                <span className="font-caption text-xs text-hero-mint">
                  {topProspect ? `${topProspect.matchingSkills.length} aligned skills` : 'No records'}
                </span>
                <span className="material-symbols-outlined text-hero-mint text-[16px]">check_circle</span>
              </div>
            </div>

            {/* Stat 4: AI Copilot Optimization Module */}
            <div className="bg-surface-dark text-on-primary p-5 rounded-2xl shadow-sm flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-hero-mint/10 blur-xl pointer-events-none"></div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-hero-mint flex items-center gap-1 font-bold">
                  ✦ Copilot Insights
                </span>
                <span className="bg-surface-container-high/20 px-2 py-0.5 rounded-full font-caption text-xs text-on-primary">
                  {combinedJobs.length > 0 ? 'Live' : 'Ready'}
                </span>
              </div>
              <div className="my-1">
                <p className="font-title-sm text-xs font-bold leading-snug text-surface-bright">
                  {topProspect && topProspect.missingSkills.length > 0
                    ? `Target: Add ${topProspect.missingSkills[0]} for ${topProspect.company}`
                    : topProspect
                    ? `Strong alignment for ${topProspect.company}`
                    : 'Ingest a job to unlock gap insights'}
                </p>
                <span className="font-caption text-xs text-on-primary-container block mt-0.5">
                  {topProspect
                    ? `${topProspect.matchingSkills.length} matched · ${topProspect.missingSkills.length} skill gaps`
                    : 'Real-time keyword optimization'}
                </span>
              </div>
              <button
                onClick={() => navigate('/resumes')}
                className="w-full bg-hero-mint hover:bg-secondary-fixed-dim text-surface-dark font-bold text-xs py-2 px-3 rounded-full flex items-center justify-center gap-1.5 transition-all text-center"
                type="button"
              >
                <span>Auto-Align Resume</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          </div>

          {/* Quick Analyzer Collapsible Input Strip */}
          {showQuickDrawer && (
            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-border-subtle shadow-sm space-y-3 transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-surface-dark text-hero-mint flex items-center justify-center">
                    <span className="material-symbols-outlined text-[18px]">bolt</span>
                  </div>
                  <div>
                    <span className="font-title-sm text-sm font-bold text-text-primary">
                      Instant JD Ingestion &amp; Calibration
                    </span>
                    <p className="font-caption text-xs text-text-secondary">
                      Paste a job posting URL (LinkedIn, Indeed, Greenhouse, Lever) or raw JD text for real-time gap scoring.
                    </p>
                  </div>
                </div>
                <span className="bg-success-pill-bg text-success-green font-bold text-xs px-2.5 py-1 rounded-full flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-success-green animate-pulse"></span> ATS Calibration
                </span>
              </div>

              <form onSubmit={handleQuickAnalyze} className="pt-2 flex flex-col gap-3">
                {rawTextMode ? (
                  <textarea
                    rows={4}
                    value={quickInput}
                    onChange={(e) => setQuickInput(e.target.value)}
                    placeholder="Paste entire job description text here..."
                    className="w-full bg-surface-container-low focus:bg-surface-container-lowest p-3 rounded-xl text-xs text-text-primary placeholder:text-text-tertiary outline-none border border-border-subtle resize-none"
                  />
                ) : (
                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    <div className="relative flex-1 w-full">
                      <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-text-tertiary text-[20px]">
                        link
                      </span>
                      <input
                        value={quickInput}
                        onChange={(e) => setQuickInput(e.target.value)}
                        className="w-full bg-surface-container-low focus:bg-surface-container-lowest pl-11 pr-4 py-2.5 rounded-full text-xs text-text-primary placeholder:text-text-tertiary outline-none border border-border-subtle transition-all shadow-inner focus:shadow-sm"
                        placeholder="https://boards.greenhouse.io/company/jobs/... or job description summary"
                        type="text"
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-end gap-3">
                  <button
                    onClick={() => setRawTextMode(!rawTextMode)}
                    className="bg-surface-container hover:bg-surface-container-high text-text-primary font-semibold text-xs px-4 py-2 rounded-full transition-all flex items-center gap-1"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px]">notes</span>
                    <span>{rawTextMode ? 'Switch to Link Input' : 'Paste Raw Text'}</span>
                  </button>
                  <button
                    type="submit"
                    disabled={analyzing || !quickInput.trim()}
                    className="bg-surface-dark hover:bg-primary-container text-on-primary font-bold text-xs px-6 py-2 rounded-full transition-all flex items-center gap-2 shadow-sm disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[16px] text-hero-mint">
                      {analyzing ? 'refresh' : 'auto_awesome'}
                    </span>
                    <span>{analyzing ? 'Analyzing...' : 'Analyze Now'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Search, Filter & View Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-surface-container-lowest p-4 rounded-2xl border border-border-subtle shadow-sm">
            {/* Search Bar */}
            <div className="relative flex-1 max-w-md">
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-text-tertiary text-[20px]">
                search
              </span>
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-surface-container-low pl-11 pr-4 py-2 rounded-full text-xs text-text-primary placeholder:text-text-tertiary outline-none focus:bg-surface-container transition-all"
                placeholder="Search by job title, company, or tech stack..."
                type="text"
              />
            </div>

            {/* Filter Pills Group */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
              <button
                onClick={() => setFilterMode('all')}
                className={`font-semibold text-xs px-3.5 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                  filterMode === 'all'
                    ? 'bg-surface-dark text-on-primary shadow-sm'
                    : 'bg-surface-container hover:bg-surface-container-high text-text-secondary hover:text-text-primary'
                }`}
                type="button"
              >
                All Match Scores ({combinedJobs.length})
              </button>
              <button
                onClick={() => setFilterMode('high')}
                className={`font-semibold text-xs px-3.5 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                  filterMode === 'high'
                    ? 'bg-surface-dark text-on-primary shadow-sm'
                    : 'bg-surface-container hover:bg-surface-container-high text-text-secondary hover:text-text-primary'
                }`}
                type="button"
              >
                High Match (&gt;80%)
              </button>
              <button
                onClick={() => setFilterMode('attention')}
                className={`font-semibold text-xs px-3.5 py-1.5 rounded-full whitespace-nowrap transition-colors flex items-center gap-1 ${
                  filterMode === 'attention'
                    ? 'bg-surface-dark text-on-primary shadow-sm'
                    : 'bg-surface-container hover:bg-surface-container-high text-text-secondary hover:text-text-primary'
                }`}
                type="button"
              >
                <span className="w-2 h-2 rounded-full bg-warning-amber"></span> Needs Attention
              </button>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 self-end lg:self-auto">
              <span className="text-xs text-text-secondary whitespace-nowrap">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-surface-container hover:bg-surface-container-high px-3.5 py-1.5 pr-8 rounded-full font-semibold text-xs text-text-primary outline-none cursor-pointer transition-all"
              >
                <option value="match">Highest Match First</option>
                <option value="company">Company Name</option>
              </select>
            </div>
          </div>

          {/* Primary Main Split Area: Jobs List / Table + Deep Inspection Panel */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Left / Center: Saved Jobs Container (8 cols) */}
            <div className="xl:col-span-8 flex flex-col space-y-4">
              {combinedJobs.length === 0 ? (
                <div className="bg-surface-container-lowest rounded-2xl border border-dashed border-border-subtle p-12 text-center shadow-sm">
                  <div className="w-12 h-12 rounded-2xl bg-surface-container flex items-center justify-center text-text-tertiary mx-auto mb-3">
                    <span className="material-symbols-outlined text-[24px]">travel_explore</span>
                  </div>
                  <h3 className="font-title-sm text-base font-bold text-text-primary">No job descriptions analyzed yet</h3>
                  <p className="text-xs text-text-secondary mt-1 max-w-md mx-auto">
                    Paste a job posting URL or job description to calibrate your active resumes with neural ATS match scoring.
                  </p>
                  <button
                    onClick={() => setShowQuickDrawer(true)}
                    className="mt-4 bg-surface-dark hover:bg-primary-container text-on-primary font-bold text-xs px-5 py-2.5 rounded-full shadow-sm"
                  >
                    + Analyze Your First Job
                  </button>
                </div>
              ) : viewMode === 'table' ? (
                /* Main Table Container Card */
                <div className="bg-surface-container-lowest rounded-2xl border border-border-subtle shadow-sm overflow-hidden">
                  <div className="p-5 flex items-center justify-between border-b border-surface-container">
                    <div>
                      <span className="font-title-sm text-sm font-bold text-text-primary">
                        Analyzed Job Opportunities
                      </span>
                      <p className="font-caption text-xs text-text-secondary">
                        Click any job row to inspect neural score break-outs and keyword alignment.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-text-secondary">Position Analyses:</span>
                      <span className="bg-surface-container px-2.5 py-1 rounded-full font-semibold text-xs text-text-primary">
                        {filteredJobs.length}
                      </span>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-surface-container-low text-text-secondary uppercase tracking-wider font-semibold border-b border-border-subtle">
                          <th className="py-3 px-4">Job Title &amp; Company</th>
                          <th className="py-3 px-4">Date Analyzed</th>
                          <th className="py-3 px-4">Target Resume</th>
                          <th className="py-3 px-4">ATS Match Score</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-subtle/50 text-text-primary">
                        {filteredJobs.map((job) => {
                          const isSelected = selectedJob?._id === job._id;
                          return (
                            <tr
                              key={job._id}
                              onClick={() => setSelectedJobId(job._id)}
                              className={`hover:bg-surface-container-low/70 transition-colors cursor-pointer ${
                                isSelected ? 'bg-surface-container-low/50 font-medium' : ''
                              }`}
                            >
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-3">
                                  <div
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm shadow-sm ${job.letterBg}`}
                                  >
                                    {job.letter}
                                  </div>
                                  <div className="flex flex-col min-w-0">
                                    <span className="font-title-sm text-xs font-bold text-text-primary truncate">
                                      {job.title}
                                    </span>
                                    <span className="font-caption text-[11px] text-text-secondary truncate">
                                      {job.company} · {job.location}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 px-4 text-text-secondary whitespace-nowrap">
                                {job.dateAnalyzed}
                              </td>
                              <td className="py-4 px-4 whitespace-nowrap">
                                <span className="bg-surface-container text-text-primary text-[11px] font-medium px-2.5 py-1 rounded-full">
                                  {job.targetResume}
                                </span>
                              </td>
                              <td className="py-4 px-4 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${job.matchBadgeColor}`}
                                  >
                                    {job.matchScore}%
                                  </div>
                                  <span className="text-[11px] text-secondary font-semibold">
                                    {job.matchLabel}
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4 whitespace-nowrap">
                                <span className={`text-[11px] px-2.5 py-1 rounded-full inline-flex items-center gap-1.5 ${job.statusColor}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${job.statusDot}`}></span>
                                  {job.status}
                                </span>
                              </td>
                              <td className="py-4 px-4 text-right whitespace-nowrap">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedJobId(job._id);
                                    }}
                                    className="bg-surface-dark hover:bg-primary-container text-on-primary font-semibold text-[11px] px-3 py-1.5 rounded-full transition-all"
                                    type="button"
                                  >
                                    Inspect
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate('/applications');
                                    }}
                                    className="bg-surface-container hover:bg-surface-container-high text-text-primary font-semibold text-[11px] px-3 py-1.5 rounded-full transition-all"
                                    type="button"
                                  >
                                    Track
                                  </button>
                                  <button
                                    onClick={(e) => handleDeleteJob(e, job._id)}
                                    className="p-1.5 rounded-full hover:bg-error-container/20 text-text-tertiary hover:text-error transition-all"
                                    title="Delete Job Analysis"
                                    type="button"
                                  >
                                    <span className="material-symbols-outlined text-[16px]">delete</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="p-4 bg-surface-container-low flex items-center justify-between text-text-secondary text-xs">
                    <span>Showing {filteredJobs.length} of {combinedJobs.length} calibrated job analyses</span>
                    <div className="flex items-center gap-2">
                      <button className="p-1 rounded hover:bg-surface-container text-text-primary disabled:opacity-40" disabled type="button">
                        <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                      </button>
                      <span className="font-medium text-text-primary">Page 1 of 1</span>
                      <button className="p-1 rounded hover:bg-surface-container text-text-primary disabled:opacity-40" disabled type="button">
                        <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* Card View Grid */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredJobs.map((job) => {
                    const isSelected = selectedJob?._id === job._id;
                    return (
                      <div
                        key={job._id}
                        onClick={() => setSelectedJobId(job._id)}
                        className={`bg-surface-container-lowest p-5 rounded-2xl border shadow-sm flex flex-col justify-between hover:shadow-md transition-all cursor-pointer ${
                          isSelected ? 'border-secondary ring-1 ring-secondary/20' : 'border-border-subtle'
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm ${job.letterBg}`}>
                                {job.letter}
                              </div>
                              <div>
                                <h3 className="font-title-sm text-xs font-bold text-text-primary">{job.title}</h3>
                                <p className="text-[11px] text-text-secondary">{job.company} · {job.location}</p>
                              </div>
                            </div>
                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${job.matchBadgeColor}`}>
                              {job.matchScore}%
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1">
                            {job.matchingSkills.slice(0, 4).map((skill, i) => (
                              <span key={i} className="text-[10px] bg-surface-container px-2 py-0.5 rounded-full text-text-secondary">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="pt-3 mt-3 border-t border-surface-container flex items-center justify-between">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full ${job.statusColor}`}>
                            {job.status}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={(e) => handleDeleteJob(e, job._id)}
                              className="p-1 rounded-full hover:bg-error-container/20 text-text-tertiary hover:text-error transition-all"
                              title="Delete Job Analysis"
                              type="button"
                            >
                              <span className="material-symbols-outlined text-[16px]">delete</span>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedJobId(job._id);
                              }}
                              className="text-xs font-bold text-secondary hover:text-on-secondary-container flex items-center gap-1"
                            >
                              <span>Inspect</span>
                              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Quick Tips Card */}
              <div className="bg-surface-container-lowest p-5 rounded-2xl border border-border-subtle shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-surface-dark flex items-center justify-center text-hero-mint flex-shrink-0">
                    <span className="material-symbols-outlined text-[24px]">psychology</span>
                  </div>
                  <div>
                    <span className="font-title-sm text-xs font-bold text-text-primary">
                      Job Calibration &amp; Tailoring Intelligence
                    </span>
                    <p className="font-body-base text-xs text-text-secondary">
                      Calibrate any job posting against your resume to extract required skills, detect keyword deficits, and auto-tailor application materials.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowQuickDrawer(true)}
                  className="bg-surface-container hover:bg-surface-container-high text-text-primary font-semibold text-xs px-4 py-2 rounded-full whitespace-nowrap transition-all"
                  type="button"
                >
                  Analyze New Job
                </button>
              </div>
            </div>

            {/* Right: Deep Inspection Panel (4 cols) */}
            <div className="xl:col-span-4 space-y-4">
              {selectedJob ? (
                <div className="bg-surface-container-lowest rounded-2xl border border-border-subtle shadow-sm p-6 space-y-5">
                  {/* Job Header & Badge */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="bg-surface-container text-on-surface-variant text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                          Active Inspect
                        </span>
                        <span className="text-[11px] text-text-tertiary">{selectedJob.idNum}</span>
                      </div>
                      <h3 className="font-headline-md text-base font-bold text-text-primary tracking-tight leading-snug">
                        {selectedJob.company} — {selectedJob.title}
                      </h3>
                      <p className="text-[11px] text-text-secondary">
                        {selectedJob.location} · Target: {selectedJob.targetResume}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={(e) => handleDeleteJob(e, selectedJob._id)}
                        className="w-9 h-9 rounded-xl bg-surface-container-low hover:bg-error-container/20 text-text-tertiary hover:text-error flex items-center justify-center transition-colors"
                        title="Delete this job analysis"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xl flex-shrink-0 shadow-sm ${selectedJob.letterBg}`}
                      >
                        {selectedJob.letter}
                      </div>
                    </div>
                  </div>

                  {/* Metric Breakdown Pods (Dark Pod Aesthetic) */}
                  <div className="bg-surface-dark text-on-primary p-4 rounded-2xl space-y-3 relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-on-primary-container uppercase font-semibold tracking-wider">
                        Calibration Breakdown
                      </span>
                      <span className="text-[11px] text-hero-mint bg-surface-container-high/10 px-2 py-0.5 rounded-full font-semibold">
                        Neural Match
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <div className="bg-surface-container-high/10 p-3 rounded-xl">
                        <span className="text-[11px] text-on-primary-container block">Overall Match</span>
                        <span className="font-metric-display text-xl font-bold text-on-primary">{selectedJob.matchScore}%</span>
                        <div className="w-full bg-surface-container-high/20 h-1.5 rounded-full mt-2 overflow-hidden">
                          <div className="bg-hero-mint h-full rounded-full" style={{ width: `${selectedJob.matchScore}%` }}></div>
                        </div>
                      </div>
                      <div className="bg-surface-container-high/10 p-3 rounded-xl">
                        <span className="text-[11px] text-on-primary-container block">ATS Score</span>
                        <span className="font-metric-display text-xl font-bold text-hero-mint">{selectedJob.atsScore}%</span>
                        <div className="w-full bg-surface-container-high/20 h-1.5 rounded-full mt-2 overflow-hidden">
                          <div className="bg-secondary-fixed h-full rounded-full" style={{ width: `${selectedJob.atsScore}%` }}></div>
                        </div>
                      </div>
                      <div className="bg-surface-container-high/10 p-3 rounded-xl">
                        <span className="text-[11px] text-on-primary-container block">Skills Match</span>
                        <span className="font-metric-display text-xl font-bold text-on-primary">{selectedJob.skillsMatchScore}%</span>
                        <div className="w-full bg-surface-container-high/20 h-1.5 rounded-full mt-2 overflow-hidden">
                          <div className="bg-warning-amber h-full rounded-full" style={{ width: `${selectedJob.skillsMatchScore}%` }}></div>
                        </div>
                      </div>
                      <div className="bg-surface-container-high/10 p-3 rounded-xl">
                        <span className="text-[11px] text-on-primary-container block">Experience</span>
                        <span className="font-metric-display text-xl font-bold text-on-primary">{selectedJob.experienceScore}%</span>
                        <div className="w-full bg-surface-container-high/20 h-1.5 rounded-full mt-2 overflow-hidden">
                          <div className="bg-hero-mint h-full rounded-full" style={{ width: `${selectedJob.experienceScore}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Matched Skills Badges */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-title-sm text-xs font-bold text-text-primary">
                        Matching Skills ({selectedJob.matchingSkills.length})
                      </span>
                      <span className="text-[11px] text-success-green font-semibold">Core Alignment</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedJob.matchingSkills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="bg-success-pill-bg text-success-green font-semibold text-xs px-2.5 py-1 rounded-full flex items-center gap-1"
                        >
                          ✓ {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Missing / Target Skills Badges */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-title-sm text-xs font-bold text-text-primary">
                        Missing or Deficit Skills ({selectedJob.missingSkills.length})
                      </span>
                      <span className="text-[11px] text-warning-amber font-semibold">Actionable</span>
                    </div>
                    {selectedJob.missingSkills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {selectedJob.missingSkills.map((skill, idx) => (
                          <span
                            key={idx}
                            className="bg-warning-pill-bg text-warning-amber font-semibold text-xs px-2.5 py-1 rounded-full flex items-center gap-1"
                          >
                            + {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-text-secondary">No missing skill deficits flagged.</p>
                    )}
                    <div className="bg-surface-container-low p-2.5 rounded-xl flex items-center gap-2 mt-1 border border-border-subtle">
                      <span className="material-symbols-outlined text-warning-amber text-[16px]">info</span>
                      <span className="text-xs text-text-secondary">{selectedJob.deficitNote}</span>
                    </div>
                  </div>

                  {/* AI Recommended Tailoring Callout */}
                  <div className="bg-gradient-to-br from-secondary-container/30 via-surface-container-low to-tertiary-fixed/20 p-4 rounded-2xl border border-secondary-container/40 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-secondary text-[20px]">auto_fix_high</span>
                      <span className="font-title-sm text-xs font-bold text-text-primary">Recommended AI Adaptation</span>
                    </div>
                    <p className="font-body-base text-xs text-text-secondary leading-relaxed">
                      {selectedJob.recommendation}
                    </p>
                    <div className="pt-1">
                      <button
                        onClick={() => navigate('/resumes')}
                        className="w-full bg-surface-dark hover:bg-primary-container text-on-primary font-bold text-xs py-2 px-4 rounded-full flex items-center justify-center gap-1.5 transition-all shadow-sm"
                        type="button"
                      >
                        <span>1-Click Apply Tailoring</span>
                        <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                      </button>
                    </div>
                  </div>

                  {/* Action Button Strip */}
                  <div className="pt-2 flex flex-col gap-2">
                    <button
                      onClick={() => navigate(`/jobs/${selectedJob._id}`)}
                      className="w-full bg-surface-dark hover:bg-primary-container text-on-primary font-bold text-xs py-2 px-4 rounded-full transition-all text-center flex items-center justify-center gap-1 shadow-sm"
                      type="button"
                    >
                      <span>Full Analysis, Tailoring &amp; Cover Letter</span>
                      <span className="material-symbols-outlined text-[15px] text-hero-mint">arrow_forward</span>
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigate('/applications')}
                        className="flex-1 bg-surface-container hover:bg-surface-container-high text-text-primary font-semibold text-xs py-2 rounded-full transition-all text-center"
                        type="button"
                      >
                        Track in Pipeline
                      </button>
                      <button
                        onClick={() => navigate('/interview')}
                        className="flex-1 bg-surface-container hover:bg-surface-container-high text-text-primary font-semibold text-xs py-2 rounded-full transition-all text-center"
                        type="button"
                      >
                        Prep for Interview ↗
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-surface-container-lowest rounded-2xl border border-dashed border-border-subtle p-8 text-center shadow-sm">
                  <span className="material-symbols-outlined text-text-tertiary text-[28px] mb-2">pageview</span>
                  <p className="text-xs text-text-secondary">
                    Select a job from the list to inspect neural ATS calibration, skill coverage, and missing keyword breakdowns.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* MOBILE VIEW (Visible on < md)                                            */}
        {/* ========================================================================= */}
        <div className="block md:hidden w-full space-y-4 pb-20 pt-1">
          {/* Top Action Header */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="font-headline-hero-mobile text-xl font-bold text-text-primary">
                Jobs &amp; Intelligence
              </h1>
              <p className="font-caption text-xs text-text-secondary mt-0.5 flex items-center gap-1.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-hero-mint"></span>
                {combinedJobs.length} active position calibrations
              </p>
            </div>
            <button
              onClick={() => setShowQuickDrawer(!showQuickDrawer)}
              className="flex items-center gap-1.5 bg-surface-dark text-on-primary font-semibold text-xs px-3.5 py-2 rounded-full shadow-sm active:scale-95 transition-transform shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Analyze Job</span>
            </button>
          </div>

          {/* Metric Summary Strip (Snap Carousel) */}
          <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-4 px-4 snap-x snap-mandatory scrollbar-none">
            {/* Metric 1 */}
            <div className="snap-start shrink-0 w-[148px] bg-surface-container-lowest rounded-2xl p-3.5 border border-border-subtle shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <span className="font-caption text-xs text-text-secondary">Avg ATS Match</span>
                <div className="w-6 h-6 rounded-full bg-surface-container-low flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[14px]">tune</span>
                </div>
              </div>
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-metric-display text-xl font-bold text-text-primary leading-none">
                    {avgMatch > 0 ? `${avgMatch}%` : '0%'}
                  </span>
                </div>
                <div className="mt-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-success-pill-bg text-success-green font-semibold text-[10px]">
                  <span className="material-symbols-outlined text-[11px]">trending_up</span>
                  {avgMatch >= 80 ? 'Optimal' : avgMatch > 0 ? 'Needs tuning' : 'No data'}
                </div>
              </div>
            </div>

            {/* Metric 2 */}
            <div className="snap-start shrink-0 w-[148px] bg-surface-container-lowest rounded-2xl p-3.5 border border-border-subtle shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <span className="font-caption text-xs text-text-secondary">Tracked Jobs</span>
                <div className="w-6 h-6 rounded-full bg-surface-container-low flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[14px]">send</span>
                </div>
              </div>
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-metric-display text-xl font-bold text-text-primary leading-none">
                    {combinedJobs.length}
                  </span>
                </div>
                <div className="mt-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-semibold text-[10px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-hero-mint"></span>
                  {combinedJobs.length > 0 ? 'Active' : 'Empty'}
                </div>
              </div>
            </div>

            {/* Metric 3 */}
            <div className="snap-start shrink-0 w-[148px] bg-surface-dark text-on-primary rounded-2xl p-3.5 shadow-sm flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -right-4 -bottom-4 w-16 h-16 rounded-full bg-hero-mint/10 pointer-events-none"></div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-caption text-xs text-text-tertiary">Top Prospect</span>
                <span className="material-symbols-outlined text-[15px] text-hero-mint">star</span>
              </div>
              <div>
                <div className="flex items-baseline gap-1">
                  <span className="font-metric-display text-xl font-bold text-on-primary leading-none">
                    {topProspect ? `${topProspect.matchScore}%` : '—'}
                  </span>
                </div>
                <div className="mt-2 text-xs font-bold text-hero-mint tracking-tight truncate">
                  {topProspect ? topProspect.company : 'None yet'}
                </div>
              </div>
            </div>
          </div>

          {/* Instant JD Ingestion Widget */}
          <div className="bg-surface-container-lowest p-3.5 rounded-2xl border border-border-subtle shadow-sm">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="material-symbols-outlined text-text-secondary text-[18px]">link</span>
              <h2 className="font-title-sm text-xs font-bold text-text-primary">Instant Job Ingestion</h2>
            </div>
            <form onSubmit={handleQuickAnalyze} className="flex flex-col gap-2">
              <div className="relative w-full">
                <input
                  value={quickInput}
                  onChange={(e) => setQuickInput(e.target.value)}
                  className="w-full bg-surface-container-low text-text-primary placeholder:text-text-tertiary text-xs px-3 py-2.5 rounded-xl outline-none"
                  placeholder="Paste job link (LinkedIn, Greenhouse, Lever)..."
                  type="text"
                />
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-text-secondary flex items-center gap-1">
                  <span className="material-symbols-outlined text-[13px] text-hero-mint">bolt</span>
                  Auto-parses ATS keywords
                </span>
                <button
                  type="submit"
                  disabled={analyzing || !quickInput.trim()}
                  className="bg-surface-dark text-on-primary text-xs font-bold px-4 py-2 rounded-full active:scale-95 transition-transform disabled:opacity-50"
                >
                  {analyzing ? 'Analyzing...' : 'Analyze JD'}
                </button>
              </div>
            </form>
          </div>

          {/* Analyzed Jobs List */}
          <div className="flex flex-col space-y-3">
            {combinedJobs.length === 0 ? (
              <div className="bg-surface-container-lowest rounded-2xl border border-dashed border-border-subtle p-6 text-center shadow-sm">
                <span className="material-symbols-outlined text-text-tertiary text-[24px] mb-2">travel_explore</span>
                <h3 className="font-title-sm text-xs font-bold text-text-primary">No job descriptions analyzed</h3>
                <p className="text-[11px] text-text-secondary mt-1">
                  Ingest a job description above to generate real-time ATS match scores.
                </p>
              </div>
            ) : (
              combinedJobs.map((job) => (
                <div
                  key={job._id}
                  onClick={() => setSelectedJobId(job._id)}
                  className="bg-surface-container-lowest rounded-2xl p-3.5 border border-border-subtle shadow-sm active:scale-[0.99] transition-transform cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${job.letterBg}`}>
                        {job.letter}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-title-sm text-xs font-bold text-text-primary truncate">{job.title}</h3>
                        <p className="text-[11px] text-text-secondary truncate mt-0.5">{job.company} · {job.location}</p>
                      </div>
                    </div>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${job.matchBadgeColor}`}>
                      {job.matchScore}% Match
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-text-secondary pt-1 border-t border-surface-container">
                    <div className="flex items-center gap-1 text-text-tertiary">
                      <span className="material-symbols-outlined text-[13px]">description</span>
                      <span>{job.targetResume}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] ${job.statusColor}`}>
                        {job.status}
                      </span>
                      <button
                        onClick={(e) => handleDeleteJob(e, job._id)}
                        className="p-1 rounded-full text-text-tertiary hover:text-error"
                        title="Delete Job Analysis"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[15px]">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default Jobs;
