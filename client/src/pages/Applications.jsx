import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useApplications } from '../hooks/useApplications';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { countUp, isReducedMotion } from '../utils/motion';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(Flip);

const STAGES = [
  { key: 'Saved', label: 'Saved', dotColor: 'bg-outline-variant' },
  { key: 'Applied', label: 'Applied', dotColor: 'bg-[#6C6CF5]' },
  { key: 'Screening', label: 'Screening', dotColor: 'bg-warning-amber' },
  { key: 'Interview', label: 'Interview', dotColor: 'bg-secondary' },
  { key: 'Offer', label: 'Offer', dotColor: 'bg-success-green' }
];

export function Applications() {
  const navigate = useNavigate();
  const { applications, loading, error, addApplication, updateApplication, deleteApplication } = useApplications();

  // Desktop Controls
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'list'
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'priority' | 'active'
  const [searchQuery, setSearchQuery] = useState('');

  // Mobile Active Stage Tab
  const [mobileStage, setMobileStage] = useState('Applied'); // 'Saved' | 'Applied' | 'Screening' | 'Interview' | 'Offer'

  // Modal & Notification State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [formData, setFormData] = useState({
    company: '',
    position: '',
    status: 'Applied',
    matchScore: 88,
    salary: '',
    location: '',
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);

  // Filter applications by search query
  const filteredApplications = applications.filter((app) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      (app.company && app.company.toLowerCase().includes(q)) ||
      (app.position && app.position.toLowerCase().includes(q)) ||
      (app.notes && app.notes.toLowerCase().includes(q))
    );
  });

  // Group real applications by stage (strictly user data, no fake default cards)
  const getStageApplications = (stageKey) => {
    return filteredApplications.filter((app) => app.status === stageKey);
  };

  // Dynamic Metrics based purely on real applications
  const totalAppsCount = applications.length;
  const activeCount = applications.filter((a) => ['Applied', 'Screening', 'Interview'].includes(a.status)).length;
  const interviewCount = applications.filter((a) => a.status === 'Interview').length;
  const offerCount = applications.filter((a) => a.status === 'Offer').length;
  const interviewRate = totalAppsCount > 0 ? ((interviewCount / totalAppsCount) * 100).toFixed(1) : '0.0';
  const offerRate = totalAppsCount > 0 ? ((offerCount / totalAppsCount) * 100).toFixed(1) : '0.0';

  // Handler for adding an application
  const handleCreateApplication = async (e) => {
    e.preventDefault();
    if (!formData.company || !formData.position) return;
    setSubmitting(true);
    try {
      if (addApplication) {
        await addApplication({
          company: formData.company,
          position: formData.position,
          status: formData.status,
          matchScore: Number(formData.matchScore) || 85,
          notes: formData.notes
        });
      }
      setToastMessage(`Logged application for ${formData.position} at ${formData.company}!`);
      setIsAddModalOpen(false);
      setFormData({
        company: '',
        position: '',
        status: 'Applied',
        matchScore: 88,
        salary: '',
        location: '',
        notes: ''
      });
      setTimeout(() => setToastMessage(''), 4000);
    } catch (err) {
      setToastMessage(err.message || 'Failed to save application');
    } finally {
      setSubmitting(false);
    }
  };

  const totalAppsRef = useRef(null);
  const activeAppsRef = useRef(null);
  const interviewRateRef = useRef(null);
  const offerRateRef = useRef(null);

  useEffect(() => {
    if (totalAppsRef.current) countUp(totalAppsRef.current, totalAppsCount, { duration: 0.25 });
    if (activeAppsRef.current) countUp(activeAppsRef.current, activeCount, { duration: 0.25 });
    if (interviewRateRef.current) countUp(interviewRateRef.current, `${interviewRate}%`, { duration: 0.25 });
    if (offerRateRef.current) countUp(offerRateRef.current, `${offerRate}%`, { duration: 0.25 });
  }, [totalAppsCount, activeCount, interviewRate, offerRate]);

  const handleStageShift = async (appId, newStatus, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    const state = !isReducedMotion() ? Flip.getState('.kanban-card') : null;
    try {
      if (updateApplication) {
        await updateApplication(appId, { status: newStatus });
      }
      if (state) {
        requestAnimationFrame(() => {
          Flip.from(state, {
            duration: 0.22,
            ease: 'power2.out',
            fade: true,
            absolute: true
          });
        });
      }
      setToastMessage(`Updated pipeline stage to ${newStatus}`);
      setTimeout(() => setToastMessage(''), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteItem = async (appId, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to remove this application from tracking?')) {
      await deleteApplication(appId);
      setToastMessage('Application removed from tracking');
      setTimeout(() => setToastMessage(''), 3000);
    }
  };

  // First offer application for highlight if available
  const offerApplication = applications.find((a) => a.status === 'Offer');

  return (
    <AppLayout>
      <div className="w-full">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="mb-4 max-w-5xl mx-auto p-3.5 rounded-2xl bg-surface-dark text-white border border-border-subtle shadow-xl flex items-center justify-between text-xs animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-hero-mint text-[18px]">check_circle</span>
              <span className="font-medium">{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage('')} className="text-text-tertiary hover:text-white">
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            DESKTOP VIEW (careercopilot_application_tracker)
            Visible on md: and wider
        ════════════════════════════════════════════════════════════════════ */}
        <div className="hidden md:flex flex-col w-full space-y-space-xl pb-16">
          {/* Top Header & Global Actions */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-space-md">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-headline-lg text-headline-lg text-text-primary tracking-tight font-bold">
                  Application Tracker
                </span>
                <span className="bg-success-pill-bg text-success-green font-label-pill text-label-pill px-2.5 py-0.5 rounded-full flex items-center gap-1 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-success-green animate-pulse"></span>
                  Live Sync Active
                </span>
              </div>
              <p className="font-body-base text-body-base text-text-secondary">
                Track, manage, and optimize every active interview pipeline in one unified Kanban board.
              </p>
            </div>

            {/* Controls Toolbar */}
            <div className="flex flex-wrap items-center gap-space-sm">
              {/* Search Bar */}
              <div className="flex items-center gap-2 bg-surface-container-lowest px-3 py-1.5 rounded-full border border-border-subtle text-xs">
                <span className="material-symbols-outlined text-text-tertiary text-[16px]">search</span>
                <input
                  type="text"
                  placeholder="Search company or title..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-text-primary placeholder-text-tertiary focus:outline-none w-44 font-body-base text-xs"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="text-text-tertiary hover:text-text-primary">
                    <span className="material-symbols-outlined text-[14px]">close</span>
                  </button>
                )}
              </div>

              {/* View Toggle */}
              <SegmentedControl
                options={[
                  { value: 'kanban', label: 'Kanban Board', icon: 'view_kanban' },
                  { value: 'list', label: 'List View', icon: 'table_rows' }
                ]}
                value={viewMode}
                onChange={setViewMode}
                size="sm"
                ariaLabel="Toggle between Kanban and List view"
              />

              {/* Primary CTA */}
              <button
                onClick={() => {
                  setFormData({
                    company: '',
                    position: '',
                    status: 'Applied',
                    matchScore: 88,
                    salary: '',
                    location: '',
                    notes: ''
                  });
                  setIsAddModalOpen(true);
                }}
                className="bg-surface-dark hover:bg-primary-container text-on-primary font-title-sm text-label-nav px-4 py-2 rounded-full flex items-center gap-1.5 transition-all shadow-sm cursor-pointer active:scale-95"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
                <span>Add Application</span>
              </button>
            </div>
          </div>

          {/* Metric Ribbon (Fintech Bento Pods Style) */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-space-md">
            {/* Stat 1: Total Applications */}
            <div className="bg-surface-container-lowest p-space-md rounded-[20px] shadow-sm flex flex-col justify-between border border-border-subtle">
              <div className="flex items-center justify-between">
                <span className="font-caption text-caption text-text-secondary">Total Applications</span>
                <span className="w-7 h-7 rounded-full bg-surface-container-low flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[16px]">folder_copy</span>
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span ref={totalAppsRef} className="font-metric-display text-metric-display text-text-primary tabular-nums font-bold">
                  {totalAppsCount}
                </span>
                <span className="font-label-pill text-label-pill text-success-green bg-success-pill-bg px-2 py-0.5 rounded-full font-semibold">
                  Active Sync
                </span>
              </div>
              <div className="mt-3 w-full bg-surface-container-low rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-surface-dark h-full rounded-full transition-all"
                  style={{ width: totalAppsCount > 0 ? '100%' : '0%' }}
                ></div>
              </div>
            </div>

            {/* Stat 2: Active Pipelines */}
            <div className="bg-surface-container-lowest p-space-md rounded-[20px] shadow-sm flex flex-col justify-between border border-border-subtle">
              <div className="flex items-center justify-between">
                <span className="font-caption text-caption text-text-secondary">Active Pipelines</span>
                <span className="w-7 h-7 rounded-full bg-surface-container-low flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[16px]">network_check</span>
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-metric-display text-metric-display text-text-primary tabular-nums font-bold">
                  {activeCount}
                </span>
                <span className="font-caption text-caption text-text-tertiary">
                  {totalAppsCount > 0 ? `${Math.round((activeCount / totalAppsCount) * 100)}% of total` : '0%'}
                </span>
              </div>
              <div className="mt-3 w-full bg-surface-container-low rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-secondary-fixed-dim h-full rounded-full transition-all"
                  style={{ width: totalAppsCount > 0 ? `${(activeCount / totalAppsCount) * 100}%` : '0%' }}
                ></div>
              </div>
            </div>

            {/* Stat 3: Interview Rate */}
            <div className="bg-surface-container-lowest p-space-md rounded-[20px] shadow-sm flex flex-col justify-between border border-border-subtle">
              <div className="flex items-center justify-between">
                <span className="font-caption text-caption text-text-secondary">Interview Rate</span>
                <span className="w-7 h-7 rounded-full bg-success-pill-bg flex items-center justify-center text-success-green">
                  <span className="material-symbols-outlined text-[16px]">psychology</span>
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span ref={interviewRateRef} className="font-metric-display text-metric-display text-text-primary tabular-nums font-bold">
                  {interviewRate}%
                </span>
                <span className="font-label-pill text-label-pill text-success-green bg-success-pill-bg px-2 py-0.5 rounded-full font-semibold">
                  {interviewCount} Active
                </span>
              </div>
              <div className="mt-3 w-full bg-surface-container-low rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-success-green h-full rounded-full transition-all"
                  style={{ width: `${Math.min(Number(interviewRate), 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Stat 4: Offer Rate */}
            <div className="bg-surface-container-lowest p-space-md rounded-[20px] shadow-sm flex flex-col justify-between border border-border-subtle">
              <div className="flex items-center justify-between">
                <span className="font-caption text-caption text-text-secondary">Offer Rate</span>
                <span className="w-7 h-7 rounded-full bg-warning-pill-bg flex items-center justify-center text-warning-amber">
                  <span className="material-symbols-outlined text-[16px]">verified</span>
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span ref={offerRateRef} className="font-metric-display text-metric-display text-text-primary tabular-nums font-bold">
                  {offerRate}%
                </span>
                <span className="font-caption text-caption text-text-secondary">
                  {offerCount} {offerCount === 1 ? 'offer' : 'offers'}
                </span>
              </div>
              <div className="mt-3 w-full bg-surface-container-low rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-warning-amber h-full rounded-full transition-all"
                  style={{ width: `${Math.min(Number(offerRate) * 3, 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Stat 5: Telemetry Pod */}
            <div className="col-span-2 md:col-span-1 bg-surface-dark text-on-primary p-space-md rounded-[20px] shadow-sm flex flex-col justify-between border border-slate-800">
              <div className="flex items-center justify-between">
                <span className="font-caption text-caption text-text-tertiary">Pipeline Velocity</span>
                <span className="w-2 h-2 rounded-full bg-hero-mint animate-pulse"></span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-metric-display text-metric-display text-on-primary tabular-nums font-bold">
                  {interviewCount > 0 ? `${interviewCount} Loops` : 'Ready'}
                </span>
                <span className="font-caption text-caption text-hero-mint font-semibold">Live status</span>
              </div>
              <div className="mt-3 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-hero-mint">bolt</span>
                <span className="font-caption text-[11px] text-text-tertiary truncate">AI Copilot Tracking</span>
              </div>
            </div>
          </div>

          {/* View Mode: Kanban vs List */}
          {viewMode === 'kanban' ? (
            /* Kanban Columns Grid (5 Columns) */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-space-md items-start">
              {STAGES.map((col) => {
                const colItems = getStageApplications(col.key);

                return (
                  <div key={col.key} className="flex flex-col space-y-3">
                    {/* Column Header */}
                    <div className="flex items-center justify-between px-2 py-1">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${col.dotColor}`}></span>
                        <span className="font-title-sm text-title-sm text-text-primary font-bold">
                          {col.label}
                        </span>
                        <span className="bg-surface-container text-on-surface-variant font-label-pill text-label-pill px-2 py-0.5 rounded-full font-semibold">
                          {colItems.length}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          setFormData({
                            company: '',
                            position: '',
                            status: col.key,
                            matchScore: 88,
                            salary: '',
                            location: '',
                            notes: ''
                          });
                          setIsAddModalOpen(true);
                        }}
                        className="text-text-tertiary hover:text-text-primary transition-colors cursor-pointer"
                        title={`Add to ${col.label}`}
                      >
                        <span className="material-symbols-outlined text-[18px]">add</span>
                      </button>
                    </div>

                    {/* Column Items */}
                    {colItems.length === 0 ? (
                      <div className="p-4 rounded-2xl bg-surface-container-lowest/40 border border-dashed border-border-subtle flex flex-col items-center justify-center text-center py-8">
                        <span className="material-symbols-outlined text-text-tertiary text-[24px] mb-1 opacity-50">
                          inbox
                        </span>
                        <span className="font-caption text-caption text-text-secondary">
                          No {col.label.toLowerCase()} roles yet
                        </span>
                        <button
                          onClick={() => {
                            setFormData({
                              company: '',
                              position: '',
                              status: col.key,
                              matchScore: 88,
                              salary: '',
                              location: '',
                              notes: ''
                            });
                            setIsAddModalOpen(true);
                          }}
                          className="mt-2 text-[11px] font-label-pill text-hero-mint font-semibold hover:underline cursor-pointer"
                        >
                          + Add {col.label}
                        </button>
                      </div>
                    ) : (
                      colItems.map((item) => {
                        const isInterview = col.key === 'Interview';
                        const isOffer = col.key === 'Offer';

                        if (isInterview) {
                          return (
                            /* INTERVIEW CARD */
                            <div
                              key={item._id}
                              data-flip-id={item._id}
                              className="kanban-card bg-surface-container-lowest p-space-md rounded-[20px] shadow-md hover:shadow-lg transition-shadow space-y-space-sm relative overflow-hidden ring-2 ring-hero-mint/40 border border-border-subtle"
                            >
                              <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-br from-hero-mint/30 via-secondary-container/20 to-transparent rounded-full pointer-events-none blur-xl"></div>
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center flex-shrink-0 text-text-primary font-bold text-sm">
                                    {item.company.charAt(0).toUpperCase()}
                                  </div>
                                  <div className="min-w-0">
                                    <h4 className="font-title-sm text-title-sm text-text-primary font-bold truncate">
                                      {item.company}
                                    </h4>
                                    <p className="font-caption text-caption text-text-secondary truncate">
                                      {item.position}
                                    </p>
                                  </div>
                                </div>
                                <span className="bg-success-pill-bg text-success-green font-label-pill text-label-pill px-2.5 py-0.5 rounded-full font-bold flex-shrink-0">
                                  {item.matchScore || 85}% Match
                                </span>
                              </div>

                              {/* Intelligence Module */}
                              <div className="bg-surface-dark text-on-primary p-3 rounded-xl space-y-2">
                                <div className="flex items-center justify-between text-text-tertiary">
                                  <span className="font-caption text-[11px] uppercase tracking-wider font-semibold text-hero-mint flex items-center gap-1">
                                    <span className="material-symbols-outlined text-[12px]">event</span>
                                    Interview Scheduled
                                  </span>
                                  <span className="font-caption text-[11px] text-text-tertiary">Live Prep</span>
                                </div>
                                <p className="font-body-medium text-caption text-on-primary font-semibold">
                                  {item.notes || 'Technical Screening & Architecture Discussion'}
                                </p>
                                <button
                                  onClick={() => navigate('/interview')}
                                  className="w-full mt-2 bg-gradient-to-r from-hero-mint to-secondary-fixed-dim hover:opacity-95 text-surface-dark font-title-sm text-[12px] font-bold py-2 px-3 rounded-full flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
                                >
                                  <span>✦</span>
                                  <span>Launch Copilot Prep</span>
                                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                                </button>
                              </div>

                              <div className="pt-1 flex items-center justify-between font-caption text-caption text-text-tertiary border-t border-border-subtle/50">
                                <select
                                  value={item.status}
                                  onChange={(e) => handleStageShift(item._id, e.target.value, e)}
                                  className="bg-surface-container text-text-primary rounded-lg text-[10px] font-semibold px-2 py-1 border border-border-subtle focus:outline-none cursor-pointer"
                                >
                                  {STAGES.map((s) => (
                                    <option key={s.key} value={s.key}>
                                      Move to {s.label}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  onClick={(e) => handleDeleteItem(item._id, e)}
                                  className="text-text-tertiary hover:text-error p-1 rounded transition-colors"
                                  title="Delete"
                                >
                                  <span className="material-symbols-outlined text-[16px]">delete</span>
                                </button>
                              </div>
                            </div>
                          );
                        }

                        if (isOffer) {
                          return (
                            /* OFFER CARD */
                            <div
                              key={item._id}
                              data-flip-id={item._id}
                              className="kanban-card bg-surface-container-lowest p-space-md rounded-[20px] shadow-md hover:shadow-lg transition-shadow space-y-space-sm border border-border-subtle relative overflow-hidden"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="w-10 h-10 rounded-full bg-[#3ECF8E]/10 text-[#3ECF8E] flex items-center justify-center flex-shrink-0 font-bold text-sm">
                                    <span className="material-symbols-outlined text-[20px]">bolt</span>
                                  </div>
                                  <div className="min-w-0">
                                    <h4 className="font-title-sm text-title-sm text-text-primary font-bold truncate">
                                      {item.company}
                                    </h4>
                                    <p className="font-caption text-caption text-text-secondary truncate">
                                      {item.position}
                                    </p>
                                  </div>
                                </div>
                                <span className="bg-success-pill-bg text-success-green font-label-pill text-label-pill px-2 py-0.5 rounded-full flex-shrink-0 font-bold">
                                  {item.matchScore || 90}% Match
                                </span>
                              </div>

                              <div className="bg-gradient-to-br from-surface-container-low to-surface-container p-3 rounded-xl space-y-1.5 border border-border-subtle">
                                <div className="flex items-center justify-between">
                                  <span className="font-caption text-[11px] text-text-secondary uppercase tracking-wider font-semibold">
                                    Offer Details
                                  </span>
                                  <span className="font-caption text-[11px] text-success-green font-semibold bg-success-pill-bg px-1.5 py-0.5 rounded">
                                    Final Decision
                                  </span>
                                </div>
                                <p className="font-caption text-[11px] text-text-primary font-medium">
                                  {item.notes || 'Formal offer received. Ready for compensation review.'}
                                </p>
                              </div>

                              <div className="space-y-2 pt-1">
                                <button
                                  onClick={() => navigate('/pricing')}
                                  className="w-full bg-surface-dark hover:bg-primary-container text-on-primary font-body-medium text-[12px] py-2 px-3 rounded-full flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
                                  type="button"
                                >
                                  <span className="material-symbols-outlined text-[16px]">balance</span>
                                  <span>Review Compensation Matrix</span>
                                </button>
                                <button
                                  onClick={() => navigate('/interview')}
                                  className="w-full bg-surface-container-low hover:bg-surface-container text-text-primary font-body-medium text-[12px] py-2 px-3 rounded-full flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                                  type="button"
                                >
                                  <span className="material-symbols-outlined text-[16px]">handshake</span>
                                  <span>AI Negotiation Script</span>
                                </button>
                              </div>

                              <div className="pt-2 flex items-center justify-between font-caption text-caption text-text-tertiary border-t border-border-subtle/50">
                                <select
                                  value={item.status}
                                  onChange={(e) => handleStageShift(item._id, e.target.value, e)}
                                  className="bg-surface-container text-text-primary rounded-lg text-[10px] font-semibold px-2 py-1 border border-border-subtle focus:outline-none cursor-pointer"
                                >
                                  {STAGES.map((s) => (
                                    <option key={s.key} value={s.key}>
                                      Move to {s.label}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  onClick={(e) => handleDeleteItem(item._id, e)}
                                  className="text-text-tertiary hover:text-error p-1 rounded transition-colors"
                                  title="Delete"
                                >
                                  <span className="material-symbols-outlined text-[16px]">delete</span>
                                </button>
                              </div>
                            </div>
                          );
                        }

                        // Standard Kanban Card for Saved / Applied / Screening
                        return (
                          <div
                            key={item._id}
                            data-flip-id={item._id}
                            className="kanban-card bg-surface-container-lowest p-space-md rounded-[20px] shadow-sm hover:shadow-md transition-shadow space-y-space-sm group border border-border-subtle relative overflow-hidden"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-10 h-10 rounded-full bg-surface-container-low text-text-primary flex items-center justify-center flex-shrink-0 font-bold text-sm">
                                  {item.company.charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                  <h4 className="font-title-sm text-title-sm text-text-primary font-bold truncate">
                                    {item.company}
                                  </h4>
                                  <p className="font-caption text-caption text-text-secondary truncate">
                                    {item.position}
                                  </p>
                                </div>
                              </div>
                              <span className="bg-success-pill-bg text-success-green font-label-pill text-label-pill px-2 py-0.5 rounded-full flex-shrink-0 font-semibold">
                                {item.matchScore || 85}% Match
                              </span>
                            </div>

                            {item.notes && (
                              <p className="text-[11px] text-text-secondary line-clamp-2 bg-surface-container-low p-2 rounded-xl">
                                {item.notes}
                              </p>
                            )}

                            {/* Footer with stage changer & delete */}
                            <div className="pt-2 flex items-center justify-between font-caption text-caption text-text-tertiary border-t border-border-subtle/50">
                              <span className="flex items-center gap-1 text-[11px]">
                                <span className="material-symbols-outlined text-[14px]">schedule</span>
                                {new Date(item.createdAt || Date.now()).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric'
                                })}
                              </span>

                              <div className="flex items-center gap-1">
                                <select
                                  value={item.status}
                                  onChange={(e) => handleStageShift(item._id, e.target.value, e)}
                                  className="bg-surface-container text-text-primary rounded-lg text-[10px] font-semibold px-2 py-1 border border-border-subtle focus:outline-none cursor-pointer"
                                >
                                  {STAGES.map((s) => (
                                    <option key={s.key} value={s.key}>
                                      Move to {s.label}
                                    </option>
                                  ))}
                                </select>

                                <button
                                  onClick={(e) => handleDeleteItem(item._id, e)}
                                  className="text-text-tertiary hover:text-error p-1 rounded transition-colors"
                                  title="Delete"
                                >
                                  <span className="material-symbols-outlined text-[16px]">delete</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}

                    {/* Quick Add Placeholder at bottom of column */}
                    <button
                      onClick={() => {
                        setFormData({
                          company: '',
                          position: '',
                          status: col.key,
                          matchScore: 88,
                          salary: '',
                          location: '',
                          notes: ''
                        });
                        setIsAddModalOpen(true);
                      }}
                      className="w-full py-2.5 rounded-[20px] bg-surface-container-lowest/60 hover:bg-surface-container-lowest text-text-secondary hover:text-text-primary font-body-medium text-caption flex items-center justify-center gap-1.5 transition-all shadow-sm border border-dashed border-border-subtle cursor-pointer"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[16px]">add</span>
                      <span>Add to {col.label}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Table / List View */
            <div className="bg-surface-container-lowest rounded-2xl shadow-sm border border-border-subtle overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="text-text-tertiary font-label-pill text-label-pill uppercase tracking-wider border-b border-border-subtle bg-surface-container-low/50">
                      <th className="py-4 px-6 font-semibold">Company &amp; Position</th>
                      <th className="py-4 px-4 font-semibold">Stage</th>
                      <th className="py-4 px-4 font-semibold">ATS Match</th>
                      <th className="py-4 px-4 font-semibold">Logged Date</th>
                      <th className="py-4 px-6 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {filteredApplications.length > 0 ? (
                      filteredApplications.map((app) => (
                        <tr key={app._id} className="hover:bg-surface-container-low transition-colors">
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center font-bold text-text-primary text-sm shadow-xs">
                                {app.company.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="font-title-sm text-title-sm text-text-primary font-semibold">
                                  {app.position}
                                </div>
                                <div className="font-caption text-caption text-text-secondary">
                                  {app.company}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <select
                              value={app.status}
                              onChange={(e) => handleStageShift(app._id, e.target.value, e)}
                              className="bg-surface-container-low border border-border-subtle rounded-full text-xs font-semibold px-3 py-1 text-text-primary focus:outline-none cursor-pointer"
                            >
                              {STAGES.map((s) => (
                                <option key={s.key} value={s.key}>
                                  {s.label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-4 px-4">
                            <span className="bg-success-pill-bg text-success-green font-label-pill text-label-pill px-2.5 py-1 rounded-full font-semibold">
                              ✓ {app.matchScore || 85}% Match
                            </span>
                          </td>
                          <td className="py-4 px-4 font-caption text-caption text-text-secondary">
                            {new Date(app.createdAt || Date.now()).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </td>
                          <td className="py-4 px-6 text-right">
                            <button
                              onClick={(e) => handleDeleteItem(app._id, e)}
                              className="p-1.5 text-text-secondary hover:text-error hover:bg-surface-container rounded-lg transition-colors cursor-pointer"
                              title="Delete Application"
                            >
                              <span className="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="py-12 text-center text-text-secondary text-sm">
                          No job applications tracked yet. Click "Add Application" above to begin.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* ════════════════════════════════════════════════════════════════════
            MOBILE VIEW (careercopilot_mobile_application_tracker)
            Visible on < md screens
        ════════════════════════════════════════════════════════════════════ */}
        <div className="md:hidden flex flex-col w-full space-y-space-md pb-16">
          {/* Section 1: Mobile Header & Actions */}
          <div className="flex items-center justify-between gap-space-sm">
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-space-xs">
                <h1 className="font-headline-hero-mobile text-headline-hero-mobile text-text-primary tracking-tight truncate font-bold">
                  Pipeline Tracker
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success-pill-bg text-success-green font-label-pill text-[11px] shrink-0 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-success-green animate-pulse"></span>
                  Live Sync
                </span>
              </div>
              <p className="font-caption text-caption text-text-secondary mt-0.5">
                {totalAppsCount} active opportunities tracked
              </p>
            </div>
            <button
              onClick={() => {
                setFormData({
                  company: '',
                  position: '',
                  status: mobileStage,
                  matchScore: 88,
                  salary: '',
                  location: '',
                  notes: ''
                });
                setIsAddModalOpen(true);
              }}
              className="shrink-0 h-9 px-4 rounded-full bg-surface-dark text-on-primary flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span className="font-title-sm text-[13px] font-semibold">Add</span>
            </button>
          </div>

          {/* Section 2: Pipeline Stages Segmented Scrollable Filter */}
          <div className="w-full overflow-x-auto no-scrollbar -mx-4 px-4">
            <div className="flex items-center gap-1.5 p-1 bg-surface-container rounded-full w-max border border-border-subtle" role="tablist">
              {STAGES.map((tab) => {
                const count = getStageApplications(tab.key).length;
                const isActive = mobileStage === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setMobileStage(tab.key)}
                    className={`px-3.5 py-1.5 rounded-full font-label-pill text-label-pill flex items-center gap-1.5 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-surface-dark text-on-primary shadow-sm font-semibold'
                        : 'text-text-secondary'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                        isActive ? 'bg-white/20 text-on-primary' : 'bg-surface-container-high text-text-secondary'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: High-Priority Metrics Row (3-Up Compact Cards) */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-surface-light rounded-xl p-2.5 shadow-sm flex flex-col justify-between border border-border-subtle">
              <div className="flex items-center justify-between">
                <span className="font-caption text-[11px] text-text-secondary truncate">Active</span>
                <span className="material-symbols-outlined text-text-tertiary text-[15px]">scatter_plot</span>
              </div>
              <div className="mt-1">
                <div className="font-metric-display text-[20px] text-text-primary leading-tight font-bold">
                  {activeCount}
                </div>
                <div className="font-caption text-[10px] text-text-secondary mt-0.5">
                  {totalAppsCount > 0 ? `${Math.round((activeCount / totalAppsCount) * 100)}% of total` : '0%'}
                </div>
              </div>
            </div>

            <div className="bg-surface-light rounded-xl p-2.5 shadow-sm flex flex-col justify-between border border-border-subtle">
              <div className="flex items-center justify-between">
                <span className="font-caption text-[11px] text-text-secondary truncate">Interview</span>
                <span className="material-symbols-outlined text-success-green text-[15px]">trending_up</span>
              </div>
              <div className="mt-1">
                <div className="font-metric-display text-[20px] text-text-primary leading-tight font-bold">
                  {interviewRate}%
                </div>
                <div className="font-caption text-[10px] text-success-green font-medium mt-0.5">
                  {interviewCount} Active
                </div>
              </div>
            </div>

            <div className="bg-surface-light rounded-xl p-2.5 shadow-sm flex flex-col justify-between border border-border-subtle">
              <div className="flex items-center justify-between">
                <span className="font-caption text-[11px] text-text-secondary truncate">Offers</span>
                <span className="material-symbols-outlined text-tertiary-container text-[15px]">bolt</span>
              </div>
              <div className="mt-1">
                <div className="font-metric-display text-[20px] text-text-primary leading-tight font-bold">
                  {offerCount}
                </div>
                <div className="font-caption text-[10px] text-success-green font-medium mt-0.5">
                  {offerRate}% rate
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Mobile Active Stage Cards (Strictly Real Applications) */}
          <div className="space-y-space-sm">
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-hero-mint"></span>
                <h2 className="font-title-sm text-title-sm text-text-primary capitalize font-bold">
                  {mobileStage} ({getStageApplications(mobileStage).length})
                </h2>
              </div>
              <button
                onClick={() => {
                  setFormData({
                    company: '',
                    position: '',
                    status: mobileStage,
                    matchScore: 88,
                    salary: '',
                    location: '',
                    notes: ''
                  });
                  setIsAddModalOpen(true);
                }}
                className="font-label-pill text-label-pill text-hero-mint font-semibold cursor-pointer"
              >
                + Add Role
              </button>
            </div>

            {getStageApplications(mobileStage).length === 0 ? (
              <div className="p-8 rounded-2xl bg-surface-light border border-dashed border-border-subtle text-center flex flex-col items-center justify-center space-y-2">
                <span className="material-symbols-outlined text-text-tertiary text-[28px] opacity-60">
                  folder_open
                </span>
                <p className="text-sm font-medium text-text-primary">No applications in {mobileStage}</p>
                <p className="text-xs text-text-secondary max-w-xs">
                  Tap below to add an application to this pipeline stage.
                </p>
                <button
                  onClick={() => {
                    setFormData({
                      company: '',
                      position: '',
                      status: mobileStage,
                      matchScore: 88,
                      salary: '',
                      location: '',
                      notes: ''
                    });
                    setIsAddModalOpen(true);
                  }}
                  className="mt-2 px-4 py-2 rounded-full bg-surface-dark text-on-primary font-label-pill text-xs font-semibold cursor-pointer"
                >
                  + Add to {mobileStage}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {getStageApplications(mobileStage).map((item) => (
                  <div
                    key={item._id}
                    className="bg-surface-light rounded-2xl p-space-md shadow-sm space-y-3 border border-border-subtle"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-surface-container-low flex items-center justify-center font-bold text-sm text-text-primary shrink-0">
                          {item.company.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-title-sm text-title-sm text-text-primary font-bold truncate">
                            {item.company}
                          </h3>
                          <p className="font-caption text-caption text-text-secondary truncate">
                            {item.position}
                          </p>
                        </div>
                      </div>
                      <span className="bg-success-pill-bg text-success-green font-label-pill text-label-pill px-2.5 py-0.5 rounded-full font-semibold">
                        {item.matchScore || 85}% Match
                      </span>
                    </div>

                    {item.notes && (
                      <p className="text-xs text-text-secondary bg-surface-container-low p-2 rounded-xl">
                        {item.notes}
                      </p>
                    )}

                    {item.status === 'Interview' && (
                      <button
                        onClick={() => navigate('/interview')}
                        className="w-full h-10 rounded-full bg-surface-dark text-on-primary flex items-center justify-center gap-2 shadow-sm font-title-sm text-xs font-bold cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-hero-mint text-[16px]">neurology</span>
                        <span>Launch Copilot Prep</span>
                      </button>
                    )}

                    <div className="flex items-center justify-between pt-1 border-t border-border-subtle">
                      <select
                        value={item.status}
                        onChange={(e) => handleStageShift(item._id, e.target.value, e)}
                        className="bg-surface-container text-text-primary rounded-lg text-xs font-semibold px-2.5 py-1 border border-border-subtle focus:outline-none cursor-pointer"
                      >
                        {STAGES.map((s) => (
                          <option key={s.key} value={s.key}>
                            Move to {s.label}
                          </option>
                        ))}
                      </select>

                      <button
                        onClick={(e) => handleDeleteItem(item._id, e)}
                        className="text-text-tertiary hover:text-error p-1 text-xs flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 5: Real Offer Alert Card (Only displays if user has an actual offer) */}
          {offerApplication && (
            <div className="relative overflow-hidden rounded-2xl bg-surface-dark text-on-primary p-space-md shadow-md space-y-3 border border-slate-800">
              <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-hero-mint/10 blur-2xl pointer-events-none"></div>
              <div className="flex items-center justify-between relative z-10">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-hero-mint font-label-pill text-[11px] font-semibold">
                  <span className="material-symbols-outlined text-[14px]">verified</span>
                  ACTIVE OFFER · FINAL ROUND
                </span>
                <span className="font-label-pill text-[11px] text-text-tertiary">Offer Stage</span>
              </div>
              <div className="relative z-10">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-headline-md text-[20px] text-on-primary font-bold">
                    {offerApplication.company}
                  </h3>
                  <span className="font-title-sm text-hero-mint font-bold">
                    {offerApplication.matchScore}% Match
                  </span>
                </div>
                <p className="font-caption text-caption text-text-tertiary mt-0.5">
                  {offerApplication.position}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 relative z-10">
                <button
                  onClick={() => navigate('/pricing')}
                  className="h-9 px-3 rounded-full bg-white/10 hover:bg-white/15 text-on-primary text-[12px] font-title-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">analytics</span>
                  Comp Matrix
                </button>
                <button
                  onClick={() => navigate('/interview')}
                  className="h-9 px-3 rounded-full bg-hero-mint text-surface-dark text-[12px] font-title-sm font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">psychology</span>
                  Negotiation Script
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ════════════════════════════════════════════════════════════════════
            ADD APPLICATION MODAL
        ════════════════════════════════════════════════════════════════════ */}
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-border-subtle relative">
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="absolute top-5 right-5 p-1.5 rounded-full text-text-tertiary hover:text-text-primary hover:bg-surface-container transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>

              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-2xl bg-surface-dark text-on-primary flex items-center justify-center shadow-sm">
                  <span className="material-symbols-outlined text-hero-mint text-[22px]">send</span>
                </div>
                <div>
                  <h3 className="font-title-sm text-title-sm text-text-primary font-bold">Add to Pipeline</h3>
                  <p className="font-caption text-caption text-text-secondary">Log and track a target job opportunity</p>
                </div>
              </div>

              <form onSubmit={handleCreateApplication} className="space-y-4">
                <div>
                  <label className="block font-label-pill text-caption text-text-secondary mb-1">Company *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Google, Stripe, Linear, Notion"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-border-subtle font-body-base text-sm text-text-primary focus:outline-none focus:border-hero-mint transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-label-pill text-caption text-text-secondary mb-1">Position Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior Frontend Developer"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-border-subtle font-body-base text-sm text-text-primary focus:outline-none focus:border-hero-mint transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-label-pill text-caption text-text-secondary mb-1">Pipeline Stage</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-border-subtle font-body-base text-sm text-text-primary focus:outline-none focus:border-hero-mint transition-colors"
                    >
                      {STAGES.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-label-pill text-caption text-text-secondary mb-1">Match Score (%)</label>
                    <input
                      type="number"
                      min="50"
                      max="100"
                      value={formData.matchScore}
                      onChange={(e) => setFormData({ ...formData, matchScore: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-border-subtle font-body-base text-sm text-text-primary focus:outline-none focus:border-hero-mint transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-label-pill text-caption text-text-secondary mb-1">Recruiter / Interview Notes</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Recruiter contact, interview round info, salary range..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low border border-border-subtle font-body-base text-sm text-text-primary focus:outline-none focus:border-hero-mint transition-colors"
                  />
                </div>

                <div className="pt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 rounded-full font-label-pill text-caption text-text-secondary hover:bg-surface-container transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-surface-dark hover:bg-primary-container text-on-primary font-label-pill text-caption px-5 py-2.5 rounded-full flex items-center gap-1.5 shadow-md active:scale-95 transition-all disabled:opacity-50 cursor-pointer font-semibold"
                  >
                    {submitting ? 'Saving...' : 'Save Application'}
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

export default Applications;
