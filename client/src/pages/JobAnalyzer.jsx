import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useJobs } from '../hooks/useJobs';
import { useResume } from '../hooks/useResume';
import { Sparkles, ArrowLeft, FileText, AlertCircle } from 'lucide-react';

export function JobAnalyzer() {
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { runJobAnalysis } = useJobs();
  const { resumes } = useResume();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!title || !description) {
      setErrorMsg('Please enter both the Job Title and Job Description text.');
      return;
    }

    setLoading(true);
    try {
      const createdJob = await runJobAnalysis(title, company || 'Target Company', description, selectedResumeId);
      navigate(`/jobs/${createdJob._id}`);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to analyze job description');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div>
          <button
            onClick={() => navigate('/jobs')}
            className="inline-flex items-center text-caption text-text-secondary hover:text-text-primary mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Jobs & Intelligence
          </button>
          <h1 className="font-headline-hero text-headline-lg font-bold text-text-primary">
            Job Match Analyzer
          </h1>
          <p className="font-body-base text-text-secondary">
            Paste a job description to calculate your ATS match score, extract required skills, and identify missing evidence without hallucinating qualifications.
          </p>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-body-medium flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <Card variant="light" padding="p-8" className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-body-medium text-body-medium text-text-primary mb-1.5 font-medium">
                  Target Role Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Senior Frontend Engineer"
                  className="w-full h-11 px-4 rounded-2xl bg-surface-container-low border border-border-subtle text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block font-body-medium text-body-medium text-text-primary mb-1.5 font-medium">
                  Company Name (Optional)
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Stripe, Google, Acme Inc."
                  className="w-full h-11 px-4 rounded-2xl bg-surface-container-low border border-border-subtle text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block font-body-medium text-body-medium text-text-primary mb-1.5 font-medium">
                Select Resume Version for Calibration
              </label>
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl bg-surface-container-low border border-border-subtle text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Use Default Resume Version</option>
                {resumes.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.name} {r.isDefault ? '(Default)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-body-medium text-body-medium text-text-primary mb-1.5 font-medium">
                Job Description Text *
              </label>
              <textarea
                required
                rows={10}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Paste full job description including requirements, responsibilities, and qualifications..."
                className="w-full p-4 rounded-2xl bg-surface-container-low border border-border-subtle text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-primary font-body-base leading-relaxed"
              ></textarea>
            </div>

            <div className="pt-2 flex items-center justify-end space-x-4">
              <Button type="button" variant="secondary" size="lg" onClick={() => navigate('/jobs')}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="lg" loading={loading}>
                <Sparkles className="w-4 h-4 mr-2 text-hero-mint" /> Run Match Analysis
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppLayout>
  );
}
