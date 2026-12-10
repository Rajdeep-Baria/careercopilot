import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { jobService } from '../services/jobService';
import { useJobs } from '../hooks/useJobs';
import { ResumeOptimizerModal } from '../components/jobs/ResumeOptimizerModal';
import { CoverLetterModal } from '../components/jobs/CoverLetterModal';
import { countUp, animateWidth } from '../utils/motion';
import {
  ArrowLeft,
  CheckCircle,
  AlertTriangle,
  Sparkles,
  FileText,
  Briefcase,
  Layers,
  ArrowRight,
  ShieldCheck,
  Zap,
  Trash2
} from 'lucide-react';

export function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { jobs, deleteJob } = useJobs();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [optimizerOpen, setOptimizerOpen] = useState(false);
  const [coverLetterOpen, setCoverLetterOpen] = useState(false);

  // Score & Rubric animation refs
  const matchScoreRef = useRef(null);
  const atsScoreRef = useRef(null);
  const skillsScoreRef = useRef(null);
  const expScoreRef = useRef(null);
  const rubric1Ref = useRef(null);
  const rubric2Ref = useRef(null);
  const rubric3Ref = useRef(null);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this job analysis?')) return;
    try {
      await deleteJob(job._id);
      navigate('/jobs');
    } catch (err) {
      console.error('Failed to delete job:', err);
    }
  };

  useEffect(() => {
    async function loadJob() {
      setLoading(true);
      try {
        const found = jobs.find((j) => j._id === id);
        if (found) {
          setJob(found);
        } else {
          const res = await jobService.getJobById(id);
          setJob(res.job);
        }
      } catch (err) {
        setError(err.message || 'Failed to load job match analysis');
      } finally {
        setLoading(false);
      }
    }
    loadJob();
  }, [id, jobs]);

  // Animate match score and rubric bars on data load
  useEffect(() => {
    if (!job) return;
    const a = job.analysis || {};
    const score = a.matchScore ?? 0;
    const ats = a.atsScore ?? score;
    const skills = a.skillsMatchScore ?? (score > 0 ? Math.round(score * 0.95) : 0);
    const exp = a.experienceMatchScore ?? score;

    if (matchScoreRef.current) countUp(matchScoreRef.current, `${score}%`, { duration: 0.25 });
    if (atsScoreRef.current) countUp(atsScoreRef.current, `${ats}%`, { duration: 0.25 });
    if (skillsScoreRef.current) countUp(skillsScoreRef.current, `${skills}%`, { duration: 0.25 });
    if (expScoreRef.current) countUp(expScoreRef.current, `${exp}%`, { duration: 0.25 });

    if (rubric1Ref.current) animateWidth(rubric1Ref.current, `${score}%`, { duration: 0.25 });
    if (rubric2Ref.current) animateWidth(rubric2Ref.current, `${skills}%`, { duration: 0.25 });
    if (rubric3Ref.current) animateWidth(rubric3Ref.current, `${exp}%`, { duration: 0.25 });
  }, [job]);

  if (loading) {
    return (
      <AppLayout>
        <div className="py-16 flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-text-secondary font-body-medium">Calculating job match index & skill alignment...</p>
        </div>
      </AppLayout>
    );
  }

  if (error || !job) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <button onClick={() => navigate('/jobs')} className="flex items-center text-text-secondary hover:text-text-primary">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Saved Jobs
          </button>
          <Card variant="light" padding="p-8" className="text-center text-red-600">
            <p className="font-bold">Job Analysis Not Found</p>
            <p className="text-sm mt-1">{error || 'The requested job analysis record could not be loaded.'}</p>
          </Card>
        </div>
      </AppLayout>
    );
  }

  const analysis = job.analysis || {};
  const reqs = job.extractedRequirements || {};
  const matchScore = analysis.matchScore ?? 0;

  return (
    <AppLayout>
      <div className="space-y-8 max-w-5xl mx-auto">
        {/* Back Link & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <button
              onClick={() => navigate('/jobs')}
              className="inline-flex items-center text-caption text-text-secondary hover:text-text-primary mb-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to Saved Jobs
            </button>
            <h1 className="font-headline-hero text-headline-lg font-bold text-text-primary">
              {job.title}
            </h1>
            <p className="text-text-secondary text-body-base">
              {job.company} • Analyzed on {new Date(job.updatedAt).toLocaleDateString()}
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <Button variant="secondary" size="md" onClick={() => setOptimizerOpen(true)}>
              <Sparkles className="w-4 h-4 mr-2 text-hero-mint" /> Optimize Resume
            </Button>
            <Button variant="primary" size="md" onClick={() => setCoverLetterOpen(true)}>
              <FileText className="w-4 h-4 mr-2 text-hero-mint" /> Generate Cover Letter
            </Button>
            <button
              onClick={handleDelete}
              className="p-2 rounded-xl border border-border-subtle hover:bg-error-container/20 text-text-tertiary hover:text-error transition-colors"
              title="Delete this job analysis"
              type="button"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Top Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card variant="light" padding="p-5" className="flex flex-col justify-between">
            <span className="font-label-pill text-label-pill text-text-secondary uppercase">Overall Match Score</span>
            <div className="flex items-baseline space-x-1 mt-2">
              <span ref={matchScoreRef} className="font-headline-hero text-3xl font-bold text-text-primary">{matchScore}%</span>
            </div>
            <Badge variant={matchScore >= 80 ? 'success' : matchScore >= 60 ? 'warning' : 'neutral'} className="mt-3 self-start">
              {matchScore >= 80 ? 'Strong Fit' : matchScore >= 60 ? 'Moderate Match' : matchScore > 0 ? 'Gap Detected' : 'Uncalibrated'}
            </Badge>
          </Card>

          <Card variant="light" padding="p-5" className="flex flex-col justify-between">
            <span className="font-label-pill text-label-pill text-text-secondary uppercase">ATS Compatibility</span>
            <div className="flex items-baseline space-x-1 mt-2">
              <span ref={atsScoreRef} className="font-headline-hero text-3xl font-bold text-success-green">{analysis.atsScore ?? matchScore}%</span>
            </div>
            <Badge variant="mint" className="mt-3 self-start">{analysis.atsScore ? 'Calibrated ATS' : 'Pending'}</Badge>
          </Card>

          <Card variant="light" padding="p-5" className="flex flex-col justify-between">
            <span className="font-label-pill text-label-pill text-text-secondary uppercase">Skills Match</span>
            <div className="flex items-baseline space-x-1 mt-2">
              <span ref={skillsScoreRef} className="font-headline-hero text-3xl font-bold text-text-primary">{analysis.skillsMatchScore ?? (matchScore > 0 ? Math.round(matchScore * 0.95) : 0)}%</span>
            </div>
            <Badge variant="neutral" className="mt-3 self-start">
              {analysis.matchingSkills?.length || 0} / {(analysis.matchingSkills?.length || 0) + (analysis.missingSkills?.length || 0)} Skills
            </Badge>
          </Card>

          <Card variant="light" padding="p-5" className="flex flex-col justify-between">
            <span className="font-label-pill text-label-pill text-text-secondary uppercase">Experience Fit</span>
            <div className="flex items-baseline space-x-1 mt-2">
              <span ref={expScoreRef} className="font-headline-hero text-3xl font-bold text-text-primary">{analysis.experienceMatchScore ?? matchScore}%</span>
            </div>
            <Badge variant="dark" className="mt-3 self-start">{analysis.experienceMatchScore >= 80 ? 'Strong Alignment' : 'Alignment Pending'}</Badge>
          </Card>
        </div>

        {/* Dynamic Rubric Breakdown Bar Card */}
        <Card variant="light" padding="p-6" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-title-sm text-title-sm font-bold text-text-primary">Match Fit Rubric</h3>
            <span className="text-caption text-text-tertiary">Real-time keyword calibration</span>
          </div>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-medium text-text-secondary mb-1">
                <span>Overall Requirement Coverage</span>
                <span className="font-bold text-text-primary">{matchScore}%</span>
              </div>
              <div className="w-full bg-surface-container-low rounded-full h-2 overflow-hidden">
                <div ref={rubric1Ref} className="bg-hero-mint h-full rounded-full" style={{ width: `${matchScore}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-text-secondary mb-1">
                <span>Technical Skills Fit</span>
                <span className="font-bold text-text-primary">{analysis.skillsMatchScore ?? (matchScore > 0 ? Math.round(matchScore * 0.95) : 0)}%</span>
              </div>
              <div className="w-full bg-surface-container-low rounded-full h-2 overflow-hidden">
                <div ref={rubric2Ref} className="bg-primary h-full rounded-full" style={{ width: `${analysis.skillsMatchScore ?? (matchScore > 0 ? Math.round(matchScore * 0.95) : 0)}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-text-secondary mb-1">
                <span>Seniority & Experience Match</span>
                <span className="font-bold text-text-primary">{analysis.experienceMatchScore ?? matchScore}%</span>
              </div>
              <div className="w-full bg-surface-container-low rounded-full h-2 overflow-hidden">
                <div ref={rubric3Ref} className="bg-secondary h-full rounded-full" style={{ width: `${analysis.experienceMatchScore ?? matchScore}%` }}></div>
              </div>
            </div>
          </div>
        </Card>

        {/* Skill Alignment: Matching Skills vs Missing Skills (Hallucination Protection Enforced) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Matching Skills */}
          <Card variant="light" padding="p-6" className="space-y-4">
            <div className="flex items-center space-x-2 text-success-green font-bold">
              <CheckCircle className="w-5 h-5" />
              <h3 className="font-title-sm text-title-sm text-text-primary">Matching Skills ({analysis.matchingSkills?.length || 0})</h3>
            </div>
            <p className="font-caption text-caption text-text-secondary">
              Verified skill credentials explicitly demonstrated in your selected resume.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {analysis.matchingSkills && analysis.matchingSkills.length > 0 ? (
                analysis.matchingSkills.map((skill, idx) => (
                  <span key={idx} className="inline-flex items-center px-3 py-1.5 rounded-full bg-success-pill-bg text-success-green font-body-medium text-sm font-semibold">
                    ✓ {skill}
                  </span>
                ))
              ) : (
                <p className="text-xs text-text-secondary">No direct skill matches detected yet.</p>
              )}
            </div>
          </Card>

          {/* Missing Skills */}
          <Card variant="light" padding="p-6" className="space-y-4 border-warning-amber/30">
            <div className="flex items-center space-x-2 text-warning-amber font-bold">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-title-sm text-title-sm text-text-primary">Missing / Unverified Skills ({analysis.missingSkills?.length || 0})</h3>
            </div>
            <p className="font-caption text-caption text-text-secondary">
              Required by job description but NOT found in your resume. CareerCopilot never fabricates these qualifications.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {analysis.missingSkills && analysis.missingSkills.length > 0 ? (
                analysis.missingSkills.map((skill, idx) => (
                  <span key={idx} className="inline-flex items-center px-3 py-1.5 rounded-full bg-warning-pill-bg text-warning-amber font-body-medium text-sm font-bold">
                    ! {skill}
                  </span>
                ))
              ) : (
                <p className="text-xs text-text-secondary">No missing skill deficits identified.</p>
              )}
            </div>
          </Card>
        </div>

        {/* Weak Evidence Callout */}
        {analysis.weakEvidence && analysis.weakEvidence.length > 0 && (
          <Card variant="light" padding="p-6" className="space-y-4 border-border-subtle">
            <div className="flex items-center space-x-2 text-text-primary font-bold">
              <ShieldCheck className="w-5 h-5 text-hero-mint" />
              <h3 className="font-title-sm text-title-sm text-text-primary">Weak Evidence Analysis</h3>
            </div>
            <div className="space-y-3">
              {analysis.weakEvidence.map((item, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-surface-container-low border border-border-subtle space-y-1">
                  <span className="font-bold text-body-medium text-text-primary">Deficit in {item.skill}</span>
                  <p className="text-body-base text-text-secondary">{item.reason}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Action Controls Hero Banner */}
        <Card variant="hero" padding="p-8" className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span className="font-label-pill text-label-pill text-text-primary uppercase font-bold">Next Action Steps</span>
            <h3 className="font-headline-md text-headline-md font-bold text-text-primary mt-1">
              Ready to apply to {job.company}?
            </h3>
            <p className="font-body-base text-text-primary/90 mt-1 max-w-lg">
              Optimize your bullet points to address keyword deficits or generate a tailored cover letter in your preferred tone.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <Button variant="primary" size="lg" onClick={() => setOptimizerOpen(true)} className="w-full sm:w-auto">
              <Sparkles className="w-4 h-4 mr-2 text-hero-mint" /> Optimize Resume
            </Button>
            <Button variant="secondary" size="lg" onClick={() => setCoverLetterOpen(true)} className="w-full sm:w-auto">
              <FileText className="w-4 h-4 mr-2" /> Cover Letter
            </Button>
          </div>
        </Card>
      </div>

      {/* Modals */}
      <ResumeOptimizerModal
        isOpen={optimizerOpen}
        onClose={() => setOptimizerOpen(false)}
        jobId={job._id}
        jobTitle={job.title}
      />
      <CoverLetterModal
        isOpen={coverLetterOpen}
        onClose={() => setCoverLetterOpen(false)}
        company={job.company}
        role={job.title}
        jobId={job._id}
      />
    </AppLayout>
  );
}
