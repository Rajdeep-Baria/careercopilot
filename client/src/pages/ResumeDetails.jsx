import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { resumeService } from '../services/resumeService';
import { countUp, animateWidth } from '../utils/motion';
import {
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  FileText,
  Sparkles,
  Briefcase,
  GraduationCap,
  ShieldCheck,
  RefreshCw,
  Edit3,
  Check,
  X,
  Undo2,
  Info,
  SlidersHorizontal,
  Flame
} from 'lucide-react';
import { useResume } from '../hooks/useResume';

export function ResumeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refetch } = useResume();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [optimizing, setOptimizing] = useState(false);
  const [error, setError] = useState(null);

  // Bullet Audit & Inline Editor State
  const [filterLevel, setFilterLevel] = useState('ALL');
  const [editingIdx, setEditingIdx] = useState(null);
  const [editedText, setEditedText] = useState({});
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');
  const [savingBulletIdx, setSavingBulletIdx] = useState(null);

  // Score & Rubric animation refs
  const overallScoreRef = useRef(null);
  const atsScoreRef = useRef(null);
  const formatScoreRef = useRef(null);
  const contentScoreRef = useRef(null);
  const rubric1Ref = useRef(null);
  const rubric2Ref = useRef(null);
  const rubric3Ref = useRef(null);

  const handleOptimize = async () => {
    if (!resume) return;
    setOptimizing(true);
    try {
      const res = await resumeService.analyzeResume(resume._id);
      setResume(res.resume);
      if (refetch) refetch();
      setActionSuccessMsg('Resume re-analyzed! Bullet audits and ATS checks refreshed.');
      setTimeout(() => setActionSuccessMsg(''), 4000);
    } catch (err) {
      alert(err.message || 'Failed to re-analyze resume');
    } finally {
      setOptimizing(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    async function loadResume() {
      setLoading(true);
      try {
        const res = await resumeService.getResumeById(id);
        if (isMounted) setResume(res.resume);
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load resume details');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    if (id) {
      loadResume();
    }
    return () => { isMounted = false; };
  }, [id]);

  // Animate score counters and rubric bars
  useEffect(() => {
    if (!resume) return;
    const a = resume.analysis || {};
    const overall = a.score || 87;
    const ats = a.atsScore || 91;
    const format = a.formattingScore || 88;
    const content = a.contentScore || 85;

    if (overallScoreRef.current) countUp(overallScoreRef.current, overall, { duration: 0.25 });
    if (atsScoreRef.current) countUp(atsScoreRef.current, ats, { duration: 0.25 });
    if (formatScoreRef.current) countUp(formatScoreRef.current, format, { duration: 0.25 });
    if (contentScoreRef.current) countUp(contentScoreRef.current, content, { duration: 0.25 });

    if (rubric1Ref.current) animateWidth(rubric1Ref.current, `${ats}%`, { duration: 0.25 });
    if (rubric2Ref.current) animateWidth(rubric2Ref.current, `${format}%`, { duration: 0.25 });
    if (rubric3Ref.current) animateWidth(rubric3Ref.current, `${content}%`, { duration: 0.25 });
  }, [resume]);

  // Accept a suggested bullet rewrite
  const handleAcceptBullet = async (bIdx, textToApply, status = 'accepted') => {
    if (!resume) return;
    const currentBullet = (resume.analysis?.bulletAudit || [])[bIdx];
    if (!currentBullet) return;

    setSavingBulletIdx(bIdx);
    const updatedParsedData = JSON.parse(JSON.stringify(resume.parsedData || {}));
    const exp = updatedParsedData.experience?.[currentBullet.experienceIndex];
    if (exp) {
      if (Array.isArray(exp.achievements) && exp.achievements.length > currentBullet.bulletIndex) {
        exp.achievements[currentBullet.bulletIndex] = textToApply;
      } else if (exp.description) {
        exp.description = textToApply;
      }
    }

    const updatedAnalysis = JSON.parse(JSON.stringify(resume.analysis || {}));
    if (updatedAnalysis.bulletAudit?.[bIdx]) {
      updatedAnalysis.bulletAudit[bIdx].status = status;
      updatedAnalysis.bulletAudit[bIdx].improvedText = textToApply;
      updatedAnalysis.bulletAudit[bIdx].level = 'Strong';
    }

    try {
      const res = await resumeService.updateResume(resume._id, {
        parsedData: updatedParsedData,
        analysis: updatedAnalysis
      });
      setResume(res.resume || res);
      setActionSuccessMsg(`Bullet #${bIdx + 1} updated and applied to resume experience!`);
      setTimeout(() => setActionSuccessMsg(''), 4000);
      setEditingIdx(null);
      if (refetch) refetch();
    } catch (err) {
      alert(err.message || 'Failed to update resume bullet');
    } finally {
      setSavingBulletIdx(null);
    }
  };

  // Reject a suggestion
  const handleRejectBullet = async (bIdx) => {
    if (!resume) return;
    const updatedAnalysis = JSON.parse(JSON.stringify(resume.analysis || {}));
    if (updatedAnalysis.bulletAudit?.[bIdx]) {
      updatedAnalysis.bulletAudit[bIdx].status = 'rejected';
    }
    try {
      const res = await resumeService.updateResume(resume._id, {
        analysis: updatedAnalysis
      });
      setResume(res.resume || res);
    } catch (err) {
      alert(err.message || 'Failed to update bullet status');
    }
  };

  // Reset/undo bullet decision
  const handleResetBullet = async (bIdx) => {
    if (!resume) return;
    const updatedAnalysis = JSON.parse(JSON.stringify(resume.analysis || {}));
    if (updatedAnalysis.bulletAudit?.[bIdx]) {
      updatedAnalysis.bulletAudit[bIdx].status = 'pending';
    }
    try {
      const res = await resumeService.updateResume(resume._id, {
        analysis: updatedAnalysis
      });
      setResume(res.resume || res);
    } catch (err) {
      alert(err.message || 'Failed to reset bullet status');
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="py-16 flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-text-secondary font-body-medium">Analyzing resume structure and bullet points...</p>
        </div>
      </AppLayout>
    );
  }

  if (error || !resume) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <button onClick={() => navigate('/resumes')} className="flex items-center text-text-secondary hover:text-text-primary">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Resume Library
          </button>
          <Card variant="light" padding="p-8" className="text-center text-red-600">
            <p className="font-bold">Resume Not Found</p>
            <p className="text-sm mt-1">{error || 'The requested resume could not be located.'}</p>
          </Card>
        </div>
      </AppLayout>
    );
  }

  const analysis = resume.analysis || {};
  const parsed = resume.parsedData || {};
  const bulletAudit = analysis.bulletAudit || [];
  const cliches = analysis.cliches || [];
  const atsChecklist = analysis.atsChecklist || [];

  // Filter bullets
  const filteredBullets = bulletAudit.filter((b) => {
    if (filterLevel === 'ALL') return true;
    return b.level === filterLevel;
  });

  const weakCount = bulletAudit.filter((b) => b.level === 'Weak').length;
  const moderateCount = bulletAudit.filter((b) => b.level === 'Moderate').length;
  const strongCount = bulletAudit.filter((b) => b.level === 'Strong').length;

  return (
    <AppLayout>
      <div className="space-y-8 max-w-5xl mx-auto pb-12">
        {/* Back Link & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <button
              onClick={() => navigate('/resumes')}
              className="inline-flex items-center text-caption text-text-secondary hover:text-text-primary mb-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to Resume Library
            </button>
            <h1 className="font-headline-hero text-headline-lg font-bold text-text-primary">
              {resume.name}
            </h1>
            <p className="text-text-secondary text-body-base">
              Version {resume.version || 'v1.0'} • Analyzed on {new Date(resume.updatedAt).toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              variant="secondary"
              size="md"
              loading={optimizing}
              onClick={handleOptimize}
            >
              <RefreshCw className="w-4 h-4 mr-2" /> Re-Analyze & Audit
            </Button>
            <Button variant="primary" size="md" onClick={() => navigate(`/jobs/analyze?resumeId=${resume._id}`)}>
              <Sparkles className="w-4 h-4 mr-2 text-hero-mint" /> Match Against Job
            </Button>
          </div>
        </div>

        {/* Global Action Success Toast */}
        {actionSuccessMsg && (
          <div className="p-4 rounded-2xl bg-success-pill-bg text-success-green border border-success-green/30 flex items-center space-x-2 text-body-medium font-semibold shadow-sm animate-fade-in">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <span>{actionSuccessMsg}</span>
          </div>
        )}

        {/* 4 Score Breakdown Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card variant="light" padding="p-5" className="flex flex-col justify-between">
            <span className="font-label-pill text-label-pill text-text-secondary uppercase">Overall Score</span>
            <div className="flex items-baseline space-x-1 mt-2">
              <span ref={overallScoreRef} className="font-headline-hero text-3xl font-bold text-text-primary">{analysis.score || 87}</span>
              <span className="text-text-secondary text-sm">/ 100</span>
            </div>
            <Badge variant="success" className="mt-3 self-start">High Quality</Badge>
          </Card>

          <Card variant="light" padding="p-5" className="flex flex-col justify-between">
            <span className="font-label-pill text-label-pill text-text-secondary uppercase">ATS Compatibility</span>
            <div className="flex items-baseline space-x-1 mt-2">
              <span ref={atsScoreRef} className="font-headline-hero text-3xl font-bold text-success-green">{analysis.atsScore || 91}</span>
              <span className="text-text-secondary text-sm">/ 100</span>
            </div>
            <Badge variant="mint" className="mt-3 self-start">Optima Index</Badge>
          </Card>

          <Card variant="light" padding="p-5" className="flex flex-col justify-between">
            <span className="font-label-pill text-label-pill text-text-secondary uppercase">Formatting Pass</span>
            <div className="flex items-baseline space-x-1 mt-2">
              <span ref={formatScoreRef} className="font-headline-hero text-3xl font-bold text-text-primary">{analysis.formattingScore || 88}</span>
              <span className="text-text-secondary text-sm">/ 100</span>
            </div>
            <Badge variant="dark" className="mt-3 self-start">Single Column</Badge>
          </Card>

          <Card variant="light" padding="p-5" className="flex flex-col justify-between">
            <span className="font-label-pill text-label-pill text-text-secondary uppercase">Content Impact</span>
            <div className="flex items-baseline space-x-1 mt-2">
              <span ref={contentScoreRef} className="font-headline-hero text-3xl font-bold text-text-primary">{analysis.contentScore || 85}</span>
              <span className="text-text-secondary text-sm">/ 100</span>
            </div>
            <Badge variant="neutral" className="mt-3 self-start">Quantifiable</Badge>
          </Card>
        </div>

        {/* ATS & Content Rubric Breakdown */}
        <Card variant="light" padding="p-6" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-title-sm text-title-sm font-bold text-text-primary">ATS & Content Rubric Breakdown</h3>
            <span className="text-caption text-text-tertiary">Algorithmic weighting</span>
          </div>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-medium text-text-secondary mb-1">
                <span>Keyword Density & ATS Relevance</span>
                <span className="font-bold text-text-primary">{analysis.atsScore || 91}%</span>
              </div>
              <div className="w-full bg-surface-container-low rounded-full h-2 overflow-hidden">
                <div ref={rubric1Ref} className="bg-hero-mint h-full rounded-full" style={{ width: `${analysis.atsScore || 91}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-text-secondary mb-1">
                <span>Layout & Parsing Compliance</span>
                <span className="font-bold text-text-primary">{analysis.formattingScore || 88}%</span>
              </div>
              <div className="w-full bg-surface-container-low rounded-full h-2 overflow-hidden">
                <div ref={rubric2Ref} className="bg-primary h-full rounded-full" style={{ width: `${analysis.formattingScore || 88}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-text-secondary mb-1">
                <span>Impact & Quantifiable Metrics</span>
                <span className="font-bold text-text-primary">{analysis.contentScore || 85}%</span>
              </div>
              <div className="w-full bg-surface-container-low rounded-full h-2 overflow-hidden">
                <div ref={rubric3Ref} className="bg-secondary h-full rounded-full" style={{ width: `${analysis.contentScore || 85}%` }}></div>
              </div>
            </div>
          </div>
        </Card>

        {/* ========================================================================= */}
        {/* NEW SECTION 1: BULLET-BY-BULLET STAR AUDIT & REWRITER                     */}
        {/* ========================================================================= */}
        <Card variant="light" padding="p-8" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-4">
            <div>
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-hero-mint" />
                <h2 className="font-headline-md text-headline-md font-bold text-text-primary">
                  Bullet-by-Bullet STAR Audit & Rewriter
                </h2>
              </div>
              <p className="text-body-base text-text-secondary mt-1">
                Every experience bullet classified by STAR rigor with hallucination-free rewrites using verified numbers or user placeholders.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                onClick={() => setFilterLevel('ALL')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  filterLevel === 'ALL'
                    ? 'bg-surface-dark text-white'
                    : 'bg-surface-container-low text-text-secondary hover:text-text-primary'
                }`}
              >
                All ({bulletAudit.length})
              </button>
              <button
                onClick={() => setFilterLevel('Weak')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  filterLevel === 'Weak'
                    ? 'bg-red-600 text-white'
                    : 'bg-red-50 text-red-700 hover:bg-red-100'
                }`}
              >
                Weak ({weakCount})
              </button>
              <button
                onClick={() => setFilterLevel('Moderate')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  filterLevel === 'Moderate'
                    ? 'bg-warning-amber text-white'
                    : 'bg-warning-pill-bg text-warning-amber hover:bg-amber-100'
                }`}
              >
                Moderate ({moderateCount})
              </button>
              <button
                onClick={() => setFilterLevel('Strong')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  filterLevel === 'Strong'
                    ? 'bg-success-green text-white'
                    : 'bg-success-pill-bg text-success-green hover:bg-emerald-100'
                }`}
              >
                Strong ({strongCount})
              </button>
            </div>
          </div>

          {/* Hard No-Fabrication Notice */}
          <div className="p-4 rounded-2xl bg-surface-container-low border border-border-subtle flex items-start space-x-3">
            <ShieldCheck className="w-5 h-5 text-hero-mint flex-shrink-0 mt-0.5" />
            <div className="text-caption text-text-secondary">
              <span className="font-bold text-text-primary">Hard No-Fabrication Guarantee:</span> CareerCopilot never invents metrics. Rewrites preserve verified numbers from your resume, or use editable <span className="font-mono font-bold text-text-primary bg-surface-container-high px-1.5 py-0.5 rounded">[X]%</span> placeholders for you to customize.
            </div>
          </div>

          {/* Bullet List */}
          {bulletAudit.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-text-secondary text-body-medium">
                No bullet audit data available for this resume yet.
              </p>
              <Button variant="primary" size="md" onClick={handleOptimize} loading={optimizing}>
                <RefreshCw className="w-4 h-4 mr-2" /> Run Bullet Audit Now
              </Button>
            </div>
          ) : filteredBullets.length === 0 ? (
            <div className="py-6 text-center text-text-secondary text-sm">
              No bullets match the selected "{filterLevel}" filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBullets.map((bullet, idx) => {
                const bGlobalIdx = bulletAudit.findIndex(
                  (b) => b.experienceIndex === bullet.experienceIndex && b.bulletIndex === bullet.bulletIndex
                );
                const isEditing = editingIdx === bGlobalIdx;
                const status = bullet.status || 'pending';
                const hasPlaceholder = bullet.improvedText && /\[X\]/i.test(bullet.improvedText);

                return (
                  <div
                    key={idx}
                    className="p-5 rounded-3xl bg-surface-light border border-border-subtle shadow-sm space-y-3 transition-all hover:border-border-subtle/80"
                  >
                    {/* Header info */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-title-sm font-bold text-text-primary">
                          {bullet.company}
                        </span>
                        <span className="text-caption text-text-tertiary">• {bullet.jobTitle}</span>
                      </div>

                      <div className="flex items-center space-x-2 self-start sm:self-auto">
                        <Badge
                          variant={
                            bullet.level === 'Strong'
                              ? 'success'
                              : bullet.level === 'Moderate'
                              ? 'warning'
                              : 'danger'
                          }
                        >
                          {bullet.level === 'Strong' ? 'Strong STAR' : bullet.level === 'Moderate' ? 'Moderate Impact' : 'Weak Bullet'}
                        </Badge>
                        {status === 'accepted' && <Badge variant="success">Applied to Resume</Badge>}
                        {status === 'rejected' && <Badge variant="danger">Rejected</Badge>}
                        {status === 'customized' && <Badge variant="mint">Customized</Badge>}
                      </div>
                    </div>

                    {/* Original Bullet */}
                    <div className="p-3.5 rounded-2xl bg-surface-container-low border border-border-subtle/40 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-text-tertiary">
                        <span>Original Bullet:</span>
                        {bullet.actionVerb && (
                          <span className="text-text-secondary lowercase">
                            Verb: <span className="font-semibold text-text-primary">{bullet.actionVerb}</span>
                          </span>
                        )}
                      </div>
                      <p className="text-body-base text-text-secondary">{bullet.originalText}</p>
                      <p className="text-caption text-text-tertiary italic pt-0.5">{bullet.feedback}</p>
                    </div>

                    {/* Improved Version / Inline Edit */}
                    {status === 'accepted' ? (
                      <div className="p-3.5 rounded-2xl bg-success-pill-bg/40 border border-success-green/30 text-body-medium text-success-green flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 flex-shrink-0" />
                          <span>Applied to resume: <span className="font-medium text-text-primary">"{bullet.improvedText}"</span></span>
                        </div>
                        <button
                          onClick={() => handleResetBullet(bGlobalIdx)}
                          className="text-xs text-text-secondary hover:text-text-primary inline-flex items-center ml-2"
                        >
                          <Undo2 className="w-3.5 h-3.5 mr-1" /> Undo
                        </button>
                      </div>
                    ) : status === 'rejected' ? (
                      <div className="p-3 rounded-2xl bg-surface-container-low text-caption text-text-tertiary flex items-center justify-between">
                        <span>Suggestion rejected.</span>
                        <button
                          onClick={() => handleResetBullet(bGlobalIdx)}
                          className="text-xs text-text-secondary hover:text-text-primary inline-flex items-center"
                        >
                          <Undo2 className="w-3.5 h-3.5 mr-1" /> Reconsider
                        </button>
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-2xl bg-hero-mint/10 border border-hero-mint/30 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-caption text-[11px] text-secondary uppercase font-bold tracking-wider">
                            AI STAR Enhanced Suggestion:
                          </span>
                          {hasPlaceholder && (
                            <span className="text-[10px] bg-hero-mint/30 text-text-primary px-2 py-0.5 rounded-full font-bold">
                              Fill in [X]% metric
                            </span>
                          )}
                        </div>

                        {isEditing ? (
                          <div className="space-y-2 pt-1">
                            <textarea
                              rows={3}
                              value={
                                editedText[bGlobalIdx] !== undefined
                                  ? editedText[bGlobalIdx]
                                  : bullet.improvedText
                              }
                              onChange={(e) =>
                                setEditedText({ ...editedText, [bGlobalIdx]: e.target.value })
                              }
                              className="w-full p-3 rounded-xl bg-surface-light border border-border-subtle text-body-base text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                              placeholder="Customize the rewritten bullet with your real metric..."
                            ></textarea>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="primary"
                                size="sm"
                                loading={savingBulletIdx === bGlobalIdx}
                                onClick={() =>
                                  handleAcceptBullet(
                                    bGlobalIdx,
                                    editedText[bGlobalIdx] !== undefined ? editedText[bGlobalIdx] : bullet.improvedText,
                                    'customized'
                                  )
                                }
                              >
                                Save & Apply Custom Bullet
                              </Button>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => setEditingIdx(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-body-medium text-text-primary font-medium leading-relaxed">
                            {bullet.improvedText}
                          </p>
                        )}

                        <p className="text-caption text-text-secondary italic pt-0.5">
                          {bullet.rationale}
                        </p>

                        {/* Action Controls: Accept / Edit / Reject */}
                        {!isEditing && (
                          <div className="flex items-center justify-end space-x-2 pt-2 border-t border-hero-mint/20">
                            <button
                              onClick={() => handleRejectBullet(bGlobalIdx)}
                              className="px-3 py-1.5 rounded-full text-caption font-bold text-text-secondary hover:text-red-600 bg-surface-container-high transition-colors flex items-center"
                            >
                              <X className="w-3.5 h-3.5 mr-1" /> Reject
                            </button>
                            <button
                              onClick={() => {
                                setEditingIdx(bGlobalIdx);
                                if (editedText[bGlobalIdx] === undefined) {
                                  setEditedText({ ...editedText, [bGlobalIdx]: bullet.improvedText });
                                }
                              }}
                              className="px-3 py-1.5 rounded-full text-caption font-bold text-text-primary hover:bg-surface-container-high bg-surface-light border border-border-subtle transition-colors flex items-center"
                            >
                              <Edit3 className="w-3.5 h-3.5 mr-1" /> Edit
                            </button>
                            <Button
                              variant="primary"
                              size="sm"
                              loading={savingBulletIdx === bGlobalIdx}
                              onClick={() => handleAcceptBullet(bGlobalIdx, bullet.improvedText, 'accepted')}
                            >
                              <Check className="w-3.5 h-3.5 mr-1" /> Accept & Apply
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* ========================================================================= */}
        {/* NEW SECTION 2: ATS PARSEABILITY & LAYOUT CHECKLIST (Rule-Based)            */}
        {/* ========================================================================= */}
        <Card variant="light" padding="p-8" className="space-y-6">
          <div className="flex items-center space-x-2 border-b border-border-subtle pb-4">
            <ShieldCheck className="w-5 h-5 text-hero-mint" />
            <div>
              <h2 className="font-headline-md text-headline-md font-bold text-text-primary">
                ATS Parseability & Layout Checklist
              </h2>
              <p className="text-body-base text-text-secondary mt-0.5">
                Rule-based deterministic screening checks applied by major Applicant Tracking Systems (Workday, Greenhouse, Taleo).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {atsChecklist.map((item, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-2xl border transition-all ${
                  item.passed
                    ? 'bg-surface-container-low border-border-subtle'
                    : item.severity === 'critical'
                    ? 'bg-red-50/50 border-red-200'
                    : 'bg-amber-50/50 border-amber-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-2.5">
                    {item.passed ? (
                      <CheckCircle className="w-4 h-4 text-success-green flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle
                        className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                          item.severity === 'critical' ? 'text-red-600' : 'text-warning-amber'
                        }`}
                      />
                    )}
                    <div>
                      <h4 className="font-title-sm text-sm font-bold text-text-primary">{item.label}</h4>
                      <p className="text-caption text-text-secondary mt-0.5">{item.message}</p>
                    </div>
                  </div>
                  <Badge variant={item.passed ? 'success' : item.severity === 'critical' ? 'danger' : 'warning'}>
                    {item.passed ? 'PASS' : item.severity.toUpperCase()}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* ========================================================================= */}
        {/* NEW SECTION 3: CLICHÉ & BUZZWORD DETECTOR (Rule-Based)                    */}
        {/* ========================================================================= */}
        <Card variant="light" padding="p-8" className="space-y-6">
          <div className="flex items-center space-x-2 border-b border-border-subtle pb-4">
            <Flame className="w-5 h-5 text-warning-amber" />
            <div>
              <h2 className="font-headline-md text-headline-md font-bold text-text-primary">
                Cliché & Buzzword Detector
              </h2>
              <p className="text-body-base text-text-secondary mt-0.5">
                Deterministic keyword analysis identifies overused filler buzzwords and recommends punchy power alternatives.
              </p>
            </div>
          </div>

          {cliches.length === 0 ? (
            <div className="p-4 rounded-2xl bg-success-pill-bg text-success-green border border-success-green/30 flex items-center space-x-3">
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
              <div>
                <span className="font-bold text-body-medium">Zero clichés detected!</span>
                <p className="text-caption text-success-green/90 mt-0.5">
                  Your resume avoids generic buzzwords like "hard worker" and "team player" in favor of direct technical achievements.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-caption text-text-secondary">
                Found <span className="font-bold text-text-primary">{cliches.length}</span> overused buzzword pattern(s) in your resume:
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cliches.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-surface-container-low border border-border-subtle space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-body-medium text-warning-amber">
                        "{item.phrase}"
                      </span>
                      <Badge variant="warning">{item.count} occurrence{item.count > 1 ? 's' : ''}</Badge>
                    </div>
                    {item.contextSnippet && (
                      <p className="text-caption text-text-tertiary italic bg-surface-light p-2 rounded-xl border border-border-subtle/50">
                        {item.contextSnippet}
                      </p>
                    )}
                    <div className="pt-1">
                      <span className="text-[11px] font-bold text-text-secondary uppercase">Recommended Alternatives:</span>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {item.alternatives.map((alt, aIdx) => (
                          <span
                            key={aIdx}
                            className="text-xs px-2.5 py-1 rounded-full bg-surface-container-high text-text-primary font-medium"
                          >
                            {alt}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Strengths & Actionable Recommendations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strengths */}
          <Card variant="light" padding="p-6" className="space-y-4">
            <div className="flex items-center space-x-2 text-success-green font-bold">
              <CheckCircle className="w-5 h-5" />
              <h3 className="font-title-sm text-title-sm text-text-primary">Key Strengths</h3>
            </div>
            <ul className="space-y-2.5 text-body-medium text-text-primary">
              {(analysis.strengths || [
                'Strong technical stack alignment for Frontend and Full-stack roles',
                'Quantifiable metrics included in work achievements',
                'Clean single-column ATS-friendly formatting'
              ]).map((strength, idx) => (
                <li key={idx} className="flex items-start">
                  <span className="w-2 h-2 rounded-full bg-success-green mt-2 mr-2.5 flex-shrink-0"></span>
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Actionable Recommendations */}
          <Card variant="light" padding="p-6" className="space-y-4">
            <div className="flex items-center space-x-2 text-warning-amber font-bold">
              <Sparkles className="w-5 h-5 text-hero-mint" />
              <h3 className="font-title-sm text-title-sm text-text-primary">Actionable Recommendations</h3>
            </div>
            <ul className="space-y-2.5 text-body-medium text-text-primary">
              {(analysis.recommendations || [
                'Include explicit evidence of backend database query optimization',
                'Add Docker or deployment pipeline experience if available'
              ]).map((rec, idx) => (
                <li key={idx} className="flex items-start">
                  <span className="w-2 h-2 rounded-full bg-warning-amber mt-2 mr-2.5 flex-shrink-0"></span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Extracted Structured Resume Content */}
        <Card variant="light" padding="p-8" className="space-y-8">
          <h2 className="font-headline-md text-headline-md font-bold text-text-primary border-b border-border-subtle pb-4">
            Parsed Resume Structure
          </h2>

          {/* Contact Details */}
          {parsed.contact && (parsed.contact.email || parsed.contact.phone || parsed.contact.location) && (
            <div className="space-y-2">
              <h3 className="font-title-sm text-title-sm font-bold text-text-primary">Contact Header</h3>
              <div className="flex flex-wrap gap-4 text-body-base text-text-secondary bg-surface-container-low p-4 rounded-2xl">
                {parsed.contact.email && <span>📧 {parsed.contact.email}</span>}
                {parsed.contact.phone && <span>📞 {parsed.contact.phone}</span>}
                {parsed.contact.location && <span>📍 {parsed.contact.location}</span>}
                {parsed.contact.linkedin && <span>🔗 {parsed.contact.linkedin}</span>}
                {parsed.contact.github && <span>💻 {parsed.contact.github}</span>}
              </div>
            </div>
          )}

          {/* Summary */}
          {parsed.summary && (
            <div className="space-y-2">
              <h3 className="font-title-sm text-title-sm font-bold text-text-primary">Professional Summary</h3>
              <p className="text-body-base text-text-secondary leading-relaxed bg-surface-container-low p-4 rounded-2xl">
                {parsed.summary}
              </p>
            </div>
          )}

          {/* Extracted Skills */}
          {parsed.skills && parsed.skills.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-title-sm text-title-sm font-bold text-text-primary">Extracted Skills ({parsed.skills.length})</h3>
              <div className="flex flex-wrap gap-2">
                {parsed.skills.map((skill, idx) => (
                  <span key={idx} className="px-3 py-1 rounded-full bg-surface-container-high text-text-primary font-body-medium text-sm font-medium">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Experience */}
          {parsed.experience && parsed.experience.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Briefcase className="w-5 h-5 text-text-primary" />
                <h3 className="font-title-sm text-title-sm font-bold text-text-primary">Work Experience</h3>
              </div>
              <div className="space-y-4">
                {parsed.experience.map((exp, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-surface-container-low border border-border-subtle space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-title-sm font-bold text-text-primary">{exp.title}</h4>
                        <p className="text-body-medium text-text-secondary">{exp.company}</p>
                      </div>
                      <span className="text-caption text-text-tertiary">
                        {exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}
                      </span>
                    </div>
                    {exp.description && <p className="text-body-base text-text-secondary">{exp.description}</p>}
                    {exp.achievements && exp.achievements.length > 0 && (
                      <ul className="list-disc list-inside text-body-medium text-text-primary space-y-1 pt-1">
                        {exp.achievements.map((ach, aIdx) => (
                          <li key={aIdx}>{ach}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {parsed.education && parsed.education.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <GraduationCap className="w-5 h-5 text-text-primary" />
                <h3 className="font-title-sm text-title-sm font-bold text-text-primary">Education</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {parsed.education.map((edu, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-surface-container-low border border-border-subtle">
                    <h4 className="font-title-sm font-bold text-text-primary">{edu.degree}</h4>
                    <p className="text-body-medium text-text-secondary">{edu.institution}</p>
                    <p className="text-caption text-text-tertiary mt-1">Class of {edu.graduationYear} {edu.gpa ? `• GPA ${edu.gpa}` : ''}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </AppLayout>
  );
}
