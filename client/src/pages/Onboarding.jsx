import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Terminal,
  Layers,
  Database,
  Palette,
  BarChart2,
  Sparkles,
  Check,
  ChevronRight,
  ArrowLeft,
  Upload,
  CheckCircle2,
  FileText,
  Target,
  Zap,
  Briefcase
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';

const ROLES = [
  {
    id: 'frontend',
    title: 'Frontend Developer',
    desc: 'Focus on modern client frameworks, React & web performance',
    tags: ['React', 'TypeScript', 'Tailwind'],
    icon: Terminal
  },
  {
    id: 'fullstack',
    title: 'Full Stack Developer',
    desc: 'End-to-end web architectures, Node.js APIs, and data layers',
    tags: ['Node.js', 'Next.js', 'PostgreSQL'],
    icon: Layers
  },
  {
    id: 'backend',
    title: 'Backend Engineer',
    desc: 'High-throughput microservices & cloud infrastructure scaling',
    tags: ['Go', 'Python', 'Distributed Systems'],
    icon: Briefcase
  },
  {
    id: 'uiux',
    title: 'UI/UX Designer',
    desc: 'Design systems, Figma tokens, and user research',
    tags: ['Figma', 'Design Systems', 'Prototyping'],
    icon: Palette
  },
  {
    id: 'data',
    title: 'Data Analyst',
    desc: 'Statistical inference, dashboards, and SQL modeling',
    tags: ['SQL', 'Python', 'PowerBI'],
    icon: BarChart2
  }
];

const EXPERIENCE_LEVELS = [
  { level: 'Entry Level', range: '0–2 years experience', detail: 'Calibrates for foundational skills and project outcomes' },
  { level: 'Mid-Senior Level', range: '3–7 years experience', detail: 'Calibrates for architecture ownership, metrics, and leadership' },
  { level: 'Lead / Executive', range: '8+ years experience', detail: 'Calibrates for strategic impact, team scaling, and executive framing' }
];

export function Onboarding() {
  const navigate = useNavigate();
  const { updateProfile } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState('Frontend Developer');
  const [selectedExp, setSelectedExp] = useState('Mid-Senior Level');
  const [selectedGoal, setSelectedGoal] = useState('ATS Match Score Optimization');
  const [loading, setLoading] = useState(false);

  const handleNextStep = () => {
    if (currentStep < 4) {
      setCurrentStep((prev) => prev + 1);
    } else {
      handleCompleteOnboarding();
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleCompleteOnboarding = async () => {
    setLoading(true);
    try {
      if (updateProfile) {
        const levelMap = {
          'Entry Level': 'entry',
          'Mid-Senior Level': 'mid',
          'Lead / Executive': 'lead'
        };
        await updateProfile({
          targetRole: selectedRole,
          careerLevel: levelMap[selectedExp] || 'mid',
          preferences: { goal: selectedGoal }
        });
      }
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = async () => {
    try {
      if (updateProfile) {
        await updateProfile({
          preferences: { skippedOnboarding: true }
        });
      }
    } catch (e) {
      console.error(e);
    }
    navigate('/dashboard');
  };

  const handleLogoClick = (e) => {
    e?.preventDefault?.();
    window.location.replace('/');
  };

  const progressPercentage = (currentStep / 4) * 100;

  return (
    <div className="min-h-screen bg-background text-white flex flex-col justify-between p-4 sm:p-8">
      {/* Header Branding */}
      <div className="max-w-5xl mx-auto w-full flex items-center justify-between py-4">
        <div
          onClick={handleLogoClick}
          className="flex items-center gap-3 cursor-pointer group select-none"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleLogoClick(e)}
          aria-label="CareerCopilot Home"
        >
          <div className="w-9 h-9 rounded-xl bg-surface-dark border border-hero-mint/30 flex items-center justify-center text-hero-mint font-extrabold text-lg group-hover:scale-105 transition-transform duration-200">
            ⚡
          </div>
          <span className="font-bold text-white text-lg tracking-tight group-hover:text-hero-mint transition-colors">CareerCopilot</span>
        </div>

        <button
          onClick={handleSkip}
          className="text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          Skip to Dashboard
        </button>
      </div>

      {/* Main Wizard Container */}
      <div className="max-w-4xl mx-auto w-full my-auto py-8">
        <Card className="p-6 sm:p-10 bg-surface-dark/95 border border-slate-800 shadow-2xl relative overflow-hidden">
          {/* Top Progress Meter */}
          <div className="space-y-4 mb-8">
            <div className="flex items-center justify-between text-xs">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-900 rounded-full border border-slate-800">
                <span className="w-2 h-2 rounded-full bg-hero-mint animate-pulse" />
                <span className="text-slate-300 font-semibold">
                  Step {currentStep} of 4 • Personalize Your Copilot
                </span>
              </div>
              <span className="text-slate-400 font-bold">{progressPercentage}% Complete</span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-hero-mint to-emerald-500 rounded-full"
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </div>

          {/* Dynamic Steps Content */}
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    What role are you targeting?
                  </h1>
                  <p className="text-slate-400 text-sm mt-1">
                    CareerCopilot calibrates your ATS scoring model and keyword analyzer to your target role.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {ROLES.map((roleItem) => {
                    const isSelected = selectedRole === roleItem.title;
                    const Icon = roleItem.icon;
                    return (
                      <div
                        key={roleItem.id}
                        onClick={() => setSelectedRole(roleItem.title)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-hero-mint/10 border-hero-mint/50 shadow-md'
                            : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              isSelected
                                ? 'bg-hero-mint text-slate-950 font-bold'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          {isSelected && (
                            <Badge variant="mint" className="text-[10px]">
                              Target Selected
                            </Badge>
                          )}
                        </div>
                        <h3 className="font-bold text-white text-sm">{roleItem.title}</h3>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">{roleItem.desc}</p>
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {roleItem.tags.map((tag, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    Select your experience level
                  </h1>
                  <p className="text-slate-400 text-sm mt-1">
                    Ensures AI recommendations match expected seniority outcomes without inventing qualifications.
                  </p>
                </div>

                <div className="space-y-3">
                  {EXPERIENCE_LEVELS.map((exp, idx) => {
                    const isSelected = selectedExp === exp.level;
                    return (
                      <div
                        key={idx}
                        onClick={() => setSelectedExp(exp.level)}
                        className={`p-5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-hero-mint/10 border-hero-mint/50 shadow-md'
                            : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div>
                          <h3 className="font-bold text-white text-base">{exp.level}</h3>
                          <div className="text-xs text-hero-mint mt-0.5">{exp.range}</div>
                          <p className="text-xs text-slate-400 mt-1">{exp.detail}</p>
                        </div>
                        {isSelected && <CheckCircle2 className="w-6 h-6 text-hero-mint" />}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    What is your primary goal?
                  </h1>
                  <p className="text-slate-400 text-sm mt-1">
                    Select your immediate focus so CareerCopilot optimizes your dashboard workflow.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    'ATS Match Score Optimization',
                    'Tailored Resume Bullet Suggestions',
                    'Active Application Tracking',
                    'Mock Interview Simulator Practice'
                  ].map((goal, idx) => {
                    const isSelected = selectedGoal === goal;
                    return (
                      <div
                        key={idx}
                        onClick={() => setSelectedGoal(goal)}
                        className={`p-5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'bg-hero-mint/10 border-hero-mint/50 shadow-md'
                            : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <Target className={`w-6 h-6 ${isSelected ? 'text-hero-mint' : 'text-slate-500'}`} />
                          {isSelected && <CheckCircle2 className="w-5 h-5 text-hero-mint" />}
                        </div>
                        <h4 className="font-bold text-white text-sm">{goal}</h4>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 text-center py-6"
              >
                <div className="w-16 h-16 rounded-full bg-hero-mint/20 border border-hero-mint/40 flex items-center justify-center text-hero-mint mx-auto">
                  <Sparkles className="w-8 h-8" />
                </div>

                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    You're All Set!
                  </h1>
                  <p className="text-slate-400 text-sm mt-2 max-w-md mx-auto">
                    Your target role <strong>({selectedRole})</strong> and experience level <strong>({selectedExp})</strong> have been saved to your copilot profile.
                  </p>
                </div>

                <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800 max-w-md mx-auto text-left text-xs text-slate-300 space-y-2">
                  <div className="flex items-center justify-between">
                    <span>Target Position:</span>
                    <strong className="text-hero-mint">{selectedRole}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Seniority Tier:</span>
                    <strong className="text-white">{selectedExp}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Focus Strategy:</span>
                    <strong className="text-purple-400">{selectedGoal}</strong>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer Control Buttons */}
          <div className="mt-10 pt-6 border-t border-slate-800 flex items-center justify-between">
            {currentStep > 1 ? (
              <Button variant="outline" onClick={handlePrevStep}>
                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
              </Button>
            ) : (
              <div />
            )}

            <Button
              variant="primary"
              onClick={handleNextStep}
              loading={loading}
              className="flex items-center gap-2"
            >
              {currentStep === 4 ? 'Enter Dashboard Workspace' : 'Continue'}
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      </div>

      {/* Simple Footer */}
      <div className="max-w-5xl mx-auto w-full text-center text-xs text-slate-500 py-4">
        CareerCopilot • AI Job Application Copilot System
      </div>
    </div>
  );
}

export default Onboarding;
