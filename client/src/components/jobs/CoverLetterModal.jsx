import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { aiService } from '../../services/aiService';
import { Sparkles, Copy, Check, RefreshCw, FileText } from 'lucide-react';

export function CoverLetterModal({ isOpen, onClose, company, role, jobId, resumeId }) {
  const [tone, setTone] = useState('Professional');
  const [coverLetter, setCoverLetter] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const tones = ['Professional', 'Confident', 'Friendly', 'Concise'];

  const handleGenerate = async (selectedTone = tone) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await aiService.generateCoverLetter(company, role, selectedTone, resumeId, jobId);
      setCoverLetter(res.coverLetter || '');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to generate cover letter');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(coverLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Cover Letter Generator — ${company || 'Target Company'}`}
      className="max-w-2xl"
    >
      <div className="space-y-5">
        {/* Tone Selector */}
        <div>
          <label className="block font-body-medium text-body-medium text-text-primary mb-2 font-medium">
            Select Cover Letter Tone
          </label>
          <div className="flex flex-wrap gap-2">
            {tones.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTone(t);
                  if (coverLetter) handleGenerate(t);
                }}
                className={`px-4 py-2 rounded-full font-label-pill text-label-pill transition-all ${
                  tone === t
                    ? 'bg-surface-dark text-surface-bright font-bold shadow-sm'
                    : 'bg-surface-container-high text-text-secondary hover:text-text-primary'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-2xl bg-red-50 text-red-700 text-caption font-bold">
            {errorMsg}
          </div>
        )}

        {!coverLetter ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-surface-dark text-hero-mint flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <div className="max-w-md mx-auto">
              <h4 className="font-title-sm font-bold text-text-primary">Tailored Cover Letter</h4>
              <p className="text-caption text-text-secondary mt-1">
                Generate a personalized cover letter matching your resume achievements to {company}'s {role} position.
              </p>
            </div>
            <Button variant="primary" size="md" onClick={() => handleGenerate()} loading={loading}>
              <Sparkles className="w-4 h-4 mr-2 text-hero-mint" /> Generate Cover Letter
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge variant="mint">{tone} Tone</Badge>
              <div className="flex items-center space-x-2">
                <Button variant="secondary" size="sm" onClick={() => handleGenerate()} loading={loading}>
                  <RefreshCw className="w-3.5 h-3.5 mr-1" /> Regenerate
                </Button>
                <Button variant="primary" size="sm" onClick={handleCopy}>
                  {copied ? <Check className="w-3.5 h-3.5 mr-1 text-hero-mint" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                  {copied ? 'Copied!' : 'Copy Text'}
                </Button>
              </div>
            </div>

            <textarea
              rows={12}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              className="w-full p-4 rounded-2xl bg-surface-container-low border border-border-subtle font-body-base text-body-base text-text-primary leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary"
            ></textarea>
          </div>
        )}
      </div>
    </Modal>
  );
}
