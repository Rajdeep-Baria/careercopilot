import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { aiService } from '../../services/aiService';
import { Sparkles, Check, X, Edit3, ArrowRight, ShieldCheck } from 'lucide-react';

export function ResumeOptimizerModal({ isOpen, onClose, jobId, jobTitle, resumeId }) {
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [decisions, setDecisions] = useState({}); // { index: 'accept' | 'reject' | 'edit' }
  const [editedText, setEditedText] = useState({});
  const [editingIdx, setEditingIdx] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFetchSuggestions = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await aiService.tailorResume(resumeId, jobId, 'Sample resume bullet points');
      setSuggestions(res.suggestions || []);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to generate resume optimization suggestions');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = (idx) => {
    setDecisions((prev) => ({ ...prev, [idx]: 'accept' }));
  };

  const handleReject = (idx) => {
    setDecisions((prev) => ({ ...prev, [idx]: 'reject' }));
  };

  const handleSaveEdit = (idx) => {
    setDecisions((prev) => ({ ...prev, [idx]: 'edited' }));
    setEditingIdx(null);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`AI Resume Optimization — ${jobTitle || 'Target Role'}`}
      className="max-w-2xl"
    >
      <div className="space-y-5">
        <div className="p-4 rounded-2xl bg-surface-container-low border border-border-subtle flex items-start space-x-3">
          <ShieldCheck className="w-5 h-5 text-hero-mint flex-shrink-0 mt-0.5" />
          <div className="text-caption text-text-secondary">
            <span className="font-bold text-text-primary">Hallucination Protection Active:</span> AI will align terminology, action verbs, and keyword framing against the job posting without inventing unverified credentials.
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-2xl bg-red-50 text-red-700 text-caption font-bold">
            {errorMsg}
          </div>
        )}

        {suggestions.length === 0 ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-surface-dark text-hero-mint flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="max-w-md mx-auto">
              <h4 className="font-title-sm font-bold text-text-primary">Tailor Bullet Points</h4>
              <p className="text-caption text-text-secondary mt-1">
                Analyze your resume bullet points against this job description to generate high-impact suggestions.
              </p>
            </div>
            <Button variant="primary" size="md" onClick={handleFetchSuggestions} loading={loading}>
              <Sparkles className="w-4 h-4 mr-2 text-hero-mint" /> Generate Optimization Suggestions
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {suggestions.map((item, idx) => {
              const status = decisions[idx];
              return (
                <div key={idx} className="p-5 rounded-3xl bg-surface-light border border-border-subtle shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-label-pill text-label-pill text-text-secondary uppercase">Suggestion #{idx + 1}</span>
                    {status === 'accept' && <Badge variant="success">Accepted</Badge>}
                    {status === 'reject' && <Badge variant="danger">Rejected</Badge>}
                    {status === 'edited' && <Badge variant="mint">Customized</Badge>}
                  </div>

                  {/* Original Text */}
                  <div className="p-3 rounded-2xl bg-surface-container-low space-y-1">
                    <span className="font-caption text-[10px] text-text-tertiary uppercase font-bold">Original:</span>
                    <p className="text-body-base text-text-secondary">{item.originalText}</p>
                  </div>

                  {/* AI Suggestion */}
                  <div className="p-3 rounded-2xl bg-hero-mint/10 border border-hero-mint/30 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-caption text-[10px] text-secondary uppercase font-bold">AI Improved Suggestion:</span>
                      <div className="flex gap-1">
                        {item.targetKeywords?.map((kw, kIdx) => (
                          <span key={kIdx} className="text-[10px] bg-hero-mint/30 text-text-primary px-2 py-0.5 rounded-full font-bold">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>

                    {editingIdx === idx ? (
                      <div className="pt-2 space-y-2">
                        <textarea
                          rows={3}
                          value={editedText[idx] !== undefined ? editedText[idx] : item.suggestedText}
                          onChange={(e) => setEditedText({ ...editedText, [idx]: e.target.value })}
                          className="w-full p-3 rounded-xl bg-surface-light border border-border-subtle text-body-base text-text-primary"
                        ></textarea>
                        <Button variant="primary" size="sm" onClick={() => handleSaveEdit(idx)}>
                          Save Custom Edit
                        </Button>
                      </div>
                    ) : (
                      <p className="text-body-medium text-text-primary font-medium">{editedText[idx] || item.suggestedText}</p>
                    )}

                    <p className="text-caption text-text-secondary italic pt-1">{item.rationale}</p>
                  </div>

                  {/* Decision Controls: Original -> Suggestion -> Accept / Reject / Edit */}
                  <div className="flex items-center justify-end space-x-2 pt-2">
                    <button
                      onClick={() => handleReject(idx)}
                      className={`px-3 py-1.5 rounded-full text-caption font-bold flex items-center transition-colors ${
                        status === 'reject' ? 'bg-red-600 text-white' : 'bg-surface-container-high text-text-secondary hover:text-red-600'
                      }`}
                    >
                      <X className="w-3.5 h-3.5 mr-1" /> Reject
                    </button>
                    <button
                      onClick={() => {
                        setEditingIdx(idx);
                        if (editedText[idx] === undefined) setEditedText({ ...editedText, [idx]: item.suggestedText });
                      }}
                      className="px-3 py-1.5 rounded-full text-caption font-bold bg-surface-container-high text-text-primary hover:bg-surface-container-low flex items-center"
                    >
                      <Edit3 className="w-3.5 h-3.5 mr-1" /> Edit
                    </button>
                    <button
                      onClick={() => handleAccept(idx)}
                      className={`px-3 py-1.5 rounded-full text-caption font-bold flex items-center transition-colors ${
                        status === 'accept' ? 'bg-success-green text-white' : 'bg-surface-dark text-surface-bright hover:bg-black'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 mr-1" /> Accept
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
