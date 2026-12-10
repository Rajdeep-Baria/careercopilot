import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ResumeUploadModal } from '../components/resume/ResumeUploadModal';
import { useResume } from '../hooks/useResume';
import { useAuth } from '../context/AuthContext';
import {
  FileText,
  Plus,
  CheckCircle,
  MoreHorizontal,
  Sparkles,
  BarChart2,
  Trash2,
  Copy,
  Edit2,
  Check,
  Clock,
  ArrowRight,
  AlertTriangle
} from 'lucide-react';

export function Resumes() {
  const { resumes, loading, error, uploadResume, updateResume, duplicateResume, deleteResume, setDefaultResume } = useResume();
  const { user } = useAuth();
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [actionError, setActionError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (activeMenuId && !e.target.closest('.resume-dropdown-container')) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeMenuId]);

  const handleUpload = async (payload) => {
    setActionError(null);
    try {
      await uploadResume(payload);
    } catch (err) {
      setActionError(err.message || 'Upload failed');
      throw err;
    }
  };

  const handleDuplicate = async (id) => {
    setActiveMenuId(null);
    setActionError(null);
    try {
      await duplicateResume(id);
    } catch (err) {
      setActionError(err.message || 'Failed to duplicate resume');
    }
  };

  const handleRename = async (id, currentName) => {
    setActiveMenuId(null);
    const newName = window.prompt('Enter new resume name:', currentName);
    if (!newName || newName.trim() === currentName) return;
    setActionError(null);
    try {
      await updateResume(id, { name: newName.trim() });
    } catch (err) {
      setActionError(err.message || 'Failed to rename resume');
    }
  };

  const handleDelete = async (id) => {
    setActiveMenuId(null);
    if (!window.confirm('Are you sure you want to delete this resume version?')) return;
    setActionError(null);
    try {
      await deleteResume(id);
    } catch (err) {
      setActionError(err.message || 'Failed to delete resume');
    }
  };

  const isPro = user?.plan === 'pro' || user?.plan === 'pro_annual';

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Page Header & Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="font-headline-lg text-headline-lg font-bold text-text-primary tracking-tight">
                Resume Library
              </h1>
              <span className="bg-surface-container text-text-secondary font-label-pill text-label-pill px-2.5 py-0.5 rounded-full">
                {resumes.length} {resumes.length === 1 ? 'Active Version' : 'Active Versions'}
              </span>
            </div>
            <p className="font-body-base text-text-secondary">
              Manage every version of your tailored resumes and analyze algorithmic performance.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="primary"
              size="md"
              onClick={() => setUploadModalOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2 text-hero-mint" /> Upload New Resume
            </Button>
          </div>
        </div>

        {/* Plan Capacity Banner */}
        <div className="relative overflow-hidden bg-surface-light border border-border-subtle rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-secondary-container/40 flex items-center justify-center flex-shrink-0 text-secondary">
              <FileText className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-title-sm text-title-sm text-text-primary font-bold">
                  {isPro
                    ? 'Resume Capacity: Unlimited version branches'
                    : `Resume Capacity: ${resumes.length} of 2 slots utilized`}
                </span>
                <Badge variant={isPro ? 'mint' : 'warning'}>{isPro ? 'Pro Active' : 'Free Plan'}</Badge>
              </div>
              <p className="font-body-base text-caption text-text-secondary">
                {isPro
                  ? 'Your Pro plan gives you unlimited resume versions, instant AI optimization, and continuous ATS calibration.'
                  : 'Free plan includes up to 2 active resume versions. Upgrade to Pro for unlimited version branches and instant AI optimization.'}
              </p>
            </div>
          </div>
          {!isPro && (
            <div className="flex items-center gap-3 self-end md:self-auto">
              <Button variant="primary" size="sm" onClick={() => navigate('/settings/billing')}>
                <Sparkles className="w-3.5 h-3.5 mr-1.5 text-hero-mint" /> Upgrade to Pro
              </Button>
            </div>
          )}
        </div>

        {/* Action Error Banner */}
        {actionError && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{actionError}</span>
            </div>
            <button onClick={() => setActionError(null)} className="text-xs font-bold underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* Loading / Error States */}
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-3">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-text-secondary font-body-medium">Loading resume versions...</p>
          </div>
        ) : error ? (
          <div className="p-6 rounded-3xl bg-red-50 text-red-700 text-center">
            <p className="font-bold">Failed to load resumes</p>
            <p className="text-sm mt-1">{error}</p>
          </div>
        ) : resumes.length === 0 ? (
          /* Empty State */
          <Card variant="light" padding="p-12" className="text-center flex flex-col items-center justify-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center text-text-secondary">
              <FileText className="w-8 h-8" />
            </div>
            <div className="max-w-md">
              <h3 className="font-headline-md text-headline-md font-bold text-text-primary">No resumes uploaded yet</h3>
              <p className="font-body-base text-text-secondary mt-1">
                Upload your master PDF resume to parse structured experience and calculate ATS compatibility.
              </p>
            </div>
            <Button variant="primary" size="lg" onClick={() => setUploadModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2 text-hero-mint" /> Upload Master Resume
            </Button>
          </Card>
        ) : (
          /* Bento Resume Grid (Matched to Stitch) */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {resumes.map((resume) => {
              const score = resume.analysis?.atsScore || resume.analysis?.score || 87;
              return (
                <Card
                  key={resume._id}
                  variant="light"
                  padding="p-6"
                  className="flex flex-col justify-between hover:shadow-md transition-shadow group relative"
                >
                  <div>
                    {/* Top Status & Dropdown Actions */}
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <div className="flex flex-wrap items-center gap-2">
                        {resume.isDefault ? (
                          <Badge variant="success" className="flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" /> Default
                          </Badge>
                        ) : (
                          <button
                            onClick={() => setDefaultResume(resume._id)}
                            className="text-caption font-label-pill text-text-secondary hover:text-text-primary flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-border-subtle hover:bg-surface-container-high transition-colors"
                          >
                            Set as Default
                          </button>
                        )}
                        <span className="bg-surface-container-low text-text-secondary font-label-pill text-label-pill px-2.5 py-1 rounded-full flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {resume.version || 'v1.0'}
                        </span>
                      </div>

                      {/* Dropdown Menu Toggle */}
                      <div className="relative resume-dropdown-container">
                        <button
                          onClick={() => setActiveMenuId(activeMenuId === resume._id ? null : resume._id)}
                          className={`p-1 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-surface-container-low transition-all duration-300 focus:outline-none ${
                            activeMenuId === resume._id ? 'rotate-90 text-primary bg-surface-container-low shadow-sm' : ''
                          }`}
                          aria-label="Resume options"
                        >
                          <MoreHorizontal className="w-5 h-5" />
                        </button>
                        <div
                          className={`absolute right-0 mt-1 w-48 bg-surface-light/95 backdrop-blur-xl rounded-2xl shadow-2xl p-1.5 z-30 space-y-0.5 border border-border-subtle transition-all duration-200 ease-out origin-top-right ${
                            activeMenuId === resume._id
                              ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto visible'
                              : 'opacity-0 -translate-y-2 scale-95 pointer-events-none invisible'
                          }`}
                        >
                          <button
                            onClick={() => { setActiveMenuId(null); navigate(`/resumes/${resume._id}`); }}
                            className="dropdown-item w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-body-medium text-text-primary hover:bg-surface-container-low cursor-pointer"
                          >
                            <BarChart2 className="w-4 h-4 text-text-secondary" /> View Analysis
                          </button>
                          <button
                            onClick={() => { setActiveMenuId(null); navigate(`/jobs/analyze?resumeId=${resume._id}`); }}
                            className="dropdown-item w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-body-medium text-text-primary hover:bg-surface-container-low cursor-pointer"
                          >
                            <Sparkles className="w-4 h-4 text-hero-mint" /> Match to Job
                          </button>
                          <button
                            onClick={() => handleRename(resume._id, resume.name)}
                            className="dropdown-item w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-body-medium text-text-primary hover:bg-surface-container-low cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4 text-text-secondary" /> Rename
                          </button>
                          <button
                            onClick={() => handleDuplicate(resume._id)}
                            className="dropdown-item w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-body-medium text-text-primary hover:bg-surface-container-low cursor-pointer"
                          >
                            <Copy className="w-4 h-4 text-text-secondary" /> Duplicate Branch
                          </button>
                          <button
                            onClick={() => handleDelete(resume._id)}
                            className="dropdown-item w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-body-medium text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" /> Delete Resume
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Resume Title */}
                    <div className="mb-4">
                      <h2
                        onClick={() => navigate(`/resumes/${resume._id}`)}
                        className="font-title-sm text-title-sm text-text-primary group-hover:text-secondary cursor-pointer transition-colors font-bold"
                      >
                        {resume.name}
                      </h2>
                      <span className="font-caption text-caption text-text-secondary">
                        PDF Format • {resume.parsedData?.skills?.length || 10} skills extracted
                      </span>
                    </div>

                    {/* Metric Docked Pod */}
                    <div className="bg-surface-container-low rounded-2xl p-4 mb-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 flex items-center justify-center flex-shrink-0">
                          <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                            <path className="text-surface-container-high" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3.5" />
                            <path className="text-success-green" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeDasharray={`${score}, 100`} strokeLinecap="round" strokeWidth="3.5" />
                          </svg>
                          <span className="absolute font-title-sm text-sm font-bold text-text-primary">{score}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-label-pill text-label-pill text-text-secondary uppercase">ATS Match Score</span>
                          <span className="font-body-medium text-body-medium text-success-green font-semibold">Optima Rank</span>
                        </div>
                      </div>
                    </div>

                    {/* Extracted Skills Preview Badges */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {(resume.parsedData?.skills || ['React', 'JavaScript', 'TypeScript', 'Node.js']).slice(0, 5).map((skill, idx) => (
                        <span key={idx} className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container-high text-text-primary text-caption font-medium">
                          {skill}
                        </span>
                      ))}
                      {(resume.parsedData?.skills?.length || 10) > 5 && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container text-text-secondary text-caption">
                          +{resume.parsedData.skills.length - 5} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Footer Buttons */}
                  <div className="pt-4 border-t border-border-subtle flex items-center justify-between gap-2">
                    <Button variant="secondary" size="sm" fullWidth onClick={() => navigate(`/resumes/${resume._id}`)}>
                      View Analysis
                    </Button>
                    <Button variant="primary" size="sm" fullWidth onClick={() => navigate(`/jobs/analyze`)}>
                      Match Job <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      <ResumeUploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onUploadSuccess={handleUpload}
      />
    </AppLayout>
  );
}
