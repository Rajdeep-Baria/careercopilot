import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Building2,
  Briefcase,
  Calendar,
  Clock,
  Sparkles,
  FileText,
  CheckCircle2,
  Plus,
  Send,
  Trash2,
  Save,
  ExternalLink,
  Tag,
  AlertCircle
} from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { applicationService } from '../services/applicationService';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';

const STATUS_OPTIONS = [
  'Saved',
  'Applied',
  'Screening',
  'Interview',
  'Offer',
  'Rejected',
  'Withdrawn'
];

export function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Note / Timeline update form state
  const [newNote, setNewNote] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Notes editor state
  const [notes, setNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  const fetchApplicationDetails = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await applicationService.getApplicationById(id);
      setApplication(res.application);
      setNotes(res.application.notes || '');
    } catch (err) {
      setError(err.message || 'Failed to fetch application details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchApplicationDetails();
  }, [fetchApplicationDetails]);

  const handleStatusUpdate = async (newStatus) => {
    if (!application) return;
    setUpdatingStatus(true);
    try {
      const updated = await applicationService.updateApplication(id, {
        status: newStatus
      });
      setApplication(updated.application);
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddTimelineEntry = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setUpdatingStatus(true);
    try {
      const updated = await applicationService.updateApplication(id, {
        note: newNote.trim()
      });
      setApplication(updated.application);
      setNewNote('');
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    try {
      const updated = await applicationService.updateApplication(id, { notes });
      setApplication(updated.application);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this application?')) {
      try {
        await applicationService.deleteApplication(id);
        navigate('/applications');
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-hero-mint"></div>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="space-y-6">
        <Link
          to="/applications"
          className="inline-flex items-center text-sm text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Applications
        </Link>
        <Card className="p-8 text-center border-red-500/30 bg-red-500/10">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-white">Application Not Found</h3>
          <p className="text-slate-400 text-sm mt-1 mb-4">{error || 'The requested application does not exist.'}</p>
          <Button variant="outline" onClick={() => navigate('/applications')}>
            Return to Tracker
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-8 pb-16">
      {/* Top Navigation & Actions */}
      <div className="flex items-center justify-between">
        <Link
          to="/applications"
          className="inline-flex items-center text-sm text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Applications
        </Link>

        <Button
          variant="outline"
          onClick={handleDelete}
          className="border-rose-500/30 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
        >
          <Trash2 className="w-4 h-4 mr-2" /> Delete Application
        </Button>
      </div>

      {/* Main Header Card */}
      <Card className="p-6 md:p-8 bg-surface-dark border border-slate-800 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-hero-mint/10 border border-hero-mint/20 flex items-center justify-center text-hero-mint font-extrabold text-2xl">
              {application.company.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                  {application.position}
                </h1>
                <Badge
                  variant={
                    application.matchScore >= 80
                      ? 'success'
                      : application.matchScore >= 60
                      ? 'warning'
                      : 'neutral'
                  }
                  className="text-xs"
                >
                  {application.matchScore}% Match Score
                </Badge>
              </div>

              <div className="flex items-center gap-4 text-sm text-slate-400 mt-2 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-slate-500" />
                  <span className="text-slate-200 font-medium">{application.company}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <span>
                    Added {new Date(application.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Status Control */}
          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Status:
            </span>
            <select
              value={application.status}
              disabled={updatingStatus}
              onChange={(e) => handleStatusUpdate(e.target.value)}
              className="bg-slate-800 text-sm font-semibold text-white px-3 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-hero-mint cursor-pointer"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Timeline & Notes */}
        <div className="lg:col-span-2 space-y-8">
          {/* Activity Timeline */}
          <Card className="p-6 bg-surface-dark border border-slate-800">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Clock className="w-5 h-5 text-hero-mint" /> Application Activity Timeline
            </h3>

            {/* Add note/update input */}
            <form onSubmit={handleAddTimelineEntry} className="mb-8 flex gap-2">
              <input
                type="text"
                placeholder="Log an update or note (e.g. Completed initial recruiter screen)..."
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-hero-mint"
              />
              <Button type="submit" variant="primary" loading={updatingStatus}>
                <Send className="w-4 h-4 mr-1" /> Log Entry
              </Button>
            </form>

            {/* Timeline Events */}
            <div className="relative pl-6 border-l-2 border-slate-800 space-y-6">
              {application.timeline && application.timeline.length > 0 ? (
                application.timeline
                  .slice()
                  .reverse()
                  .map((item, idx) => (
                    <div key={idx} className="relative group">
                      {/* Circle dot on line */}
                      <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-slate-900 border-2 border-hero-mint flex items-center justify-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-hero-mint" />
                      </div>

                      <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/80">
                        <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                          <span className="font-semibold text-hero-mint uppercase tracking-wider">
                            {item.status || application.status}
                          </span>
                          <span>
                            {new Date(item.date).toLocaleString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                        <p className="text-sm text-slate-200">{item.note}</p>
                      </div>
                    </div>
                  ))
              ) : (
                <p className="text-sm text-slate-500">No activity timeline logged yet.</p>
              )}
            </div>
          </Card>

          {/* Personal Application Notes */}
          <Card className="p-6 bg-surface-dark border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-400" /> General Application Notes
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSaveNotes}
                loading={savingNotes}
              >
                <Save className="w-4 h-4 mr-1.5" /> Save Notes
              </Button>
            </div>
            <textarea
              rows={6}
              placeholder="Record interviewer names, key questions asked, target compensation range, or follow-up dates..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-4 bg-slate-900/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-hero-mint/50 leading-relaxed"
            />
          </Card>
        </div>

        {/* Right Column: Linked Resume & Match Info */}
        <div className="space-y-8">
          {/* Linked Job Analysis Card */}
          {application.jobId ? (
            <Card className="p-6 bg-surface-dark border border-slate-800">
              <h3 className="text-base font-bold text-white mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-hero-mint" /> Saved Job Analysis
                </span>
                <Link
                  to={`/jobs/${application.jobId._id}`}
                  className="text-xs text-hero-mint hover:underline flex items-center gap-1"
                >
                  View <ExternalLink className="w-3 h-3" />
                </Link>
              </h3>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <div className="font-semibold text-slate-300 mb-1">Target Position</div>
                  <div className="text-slate-400">{application.jobId.title}</div>
                </div>

                {application.jobId.analysis && (
                  <>
                    <div className="flex justify-between items-center py-2 border-b border-slate-800">
                      <span className="text-slate-400">Match Score</span>
                      <span className="font-bold text-hero-mint">
                        {application.jobId.analysis.matchScore}%
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-slate-800">
                      <span className="text-slate-400">ATS Readiness</span>
                      <span className="font-bold text-blue-400">
                        {application.jobId.analysis.atsScore}%
                      </span>
                    </div>

                    <div className="pt-2">
                      <div className="font-semibold text-slate-300 mb-2">Matching Skills</div>
                      <div className="flex flex-wrap gap-1.5">
                        {application.jobId.analysis.matchingSkills?.slice(0, 5).map((skill, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </Card>
          ) : (
            <Card className="p-6 bg-surface-dark border border-slate-800 text-center">
              <Sparkles className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <h4 className="text-sm font-semibold text-white">No Linked Job Analysis</h4>
              <p className="text-xs text-slate-400 mt-1 mb-4">
                Run an AI Job Match Analysis to benchmark your resume for this position.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/jobs/new')}
                className="w-full"
              >
                Analyze Job Posting
              </Button>
            </Card>
          )}

          {/* Attached Resume */}
          <Card className="p-6 bg-surface-dark border border-slate-800">
            <h3 className="text-base font-bold text-white mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-purple-400" /> Attached Resume
              </span>
            </h3>

            {application.resumeId ? (
              <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 space-y-3">
                <div className="font-semibold text-white text-sm">
                  {application.resumeId.title || application.resumeId.fileName}
                </div>
                <div className="text-xs text-slate-400">
                  Used for this application submission
                </div>
                <Link to={`/resumes/${application.resumeId._id}`}>
                  <Button variant="outline" size="sm" className="w-full mt-2 text-xs">
                    View Resume Version
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-xs text-slate-400 mb-3">No specific resume linked.</p>
                <Link to="/resumes">
                  <Button variant="outline" size="sm" className="w-full text-xs">
                    Select Resume
                  </Button>
                </Link>
              </div>
            )}
          </Card>

          {/* Quick Actions */}
          <Card className="p-6 bg-surface-dark border border-slate-800 space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Quick Copilot Actions
            </h3>
            <Button
              variant="secondary"
              onClick={() => navigate('/interview')}
              className="w-full justify-start text-xs"
            >
              <Sparkles className="w-4 h-4 mr-2 text-hero-mint" /> Practice Interview Questions
            </Button>
          </Card>
        </div>
      </div>
      </div>
    </AppLayout>
  );
}

export default ApplicationDetails;
