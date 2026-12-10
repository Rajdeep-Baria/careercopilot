import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppLayout } from '../layouts/AppLayout';
import { aiService } from '../services/aiService';
import { useJobs } from '../hooks/useJobs';

// Default practice tracks
const BASE_PRACTICE_DECKS = [
  {
    id: 'behavioral-star',
    role: 'Full Stack Engineer',
    company: 'General Tech Track',
    round: 'Behavioral & Leadership',
    title: 'Behavioral STAR Method Practice',
    desc: 'Master situational questions on cross-functional alignment, handling technical disagreements, and production deadlines.',
    count: 'STAR Rubric',
    metric: 'Core Readiness',
    icon: 'psychology',
    badge: 'Core Competency'
  },
  {
    id: 'system-design',
    role: 'Systems Architect',
    company: 'Scalable Systems',
    round: 'Architecture & Tradeoffs',
    title: 'System Design & Scalability',
    desc: 'Distributed event processing, API design, caching strategies, and data consistency under high concurrent load.',
    count: 'Architecture Rubric',
    metric: 'System Design',
    icon: 'account_tree',
    badge: 'Technical Track'
  },
  {
    id: 'frontend-coding',
    role: 'Frontend Specialist',
    company: 'UI Engineering',
    round: 'Frameworks & Performance',
    title: 'Frontend & UI Performance',
    desc: 'State management patterns, web vitals optimization, asynchronous rendering, and component lifecycle edge cases.',
    count: 'Frontend Rubric',
    metric: 'Engineering Depth',
    icon: 'layers',
    badge: 'Coding Track'
  }
];

const DEFAULT_QUESTIONS = [
  {
    id: 1,
    category: 'System Design & Architecture',
    focusArea: 'Scalability & Distributed State',
    levelBadge: 'Core Technical',
    question: 'How do you design a high-availability client-server architecture capable of handling intermittent offline connectivity and data synchronization?',
    refBadge: 'Architecture',
    priorityBadge: 'High Priority Prompt',
    recommendedTime: '4-6 min',
    tips: 'Focus on conflict resolution strategies, caching tiers, data persistence, and recovery mechanisms.',
    sampleAnswer: 'Outline an offline-first architecture using local persistence (IndexedDB/SQLite) paired with an event-driven synchronization queue. When network connectivity restores, reconcile state using monotonic vector timestamps or idempotent mutation batches with explicit fallback handlers.',
    sampleKeywords: ['Event queue', 'Offline-first', 'Idempotency', 'Conflict resolution'],
    defaultResponse: ''
  },
  {
    id: 2,
    category: 'Technical Problem Solving',
    focusArea: 'Performance & Profiling',
    levelBadge: 'Engineering Core',
    question: 'Walk me through how you diagnose and resolve a severe latency regression or memory bottleneck in a production web application.',
    refBadge: 'Performance',
    priorityBadge: 'Diagnostic Prompt',
    recommendedTime: '3-5 min',
    tips: 'Mention profiling tools, isolating regressions with telemetry, memory snapshots, and quantifying improvement.',
    sampleAnswer: 'Start by examining application telemetry and APM traces to locate bottleneck spans. Reproduce locally using profiler snapshots to detect retained closures, detached DOM trees, or unthrottled re-renders. Validate the fix with synthetic benchmarks before canary deployment.',
    sampleKeywords: ['APM telemetry', 'Profiler snapshots', 'Bottleneck isolation', 'Canary release'],
    defaultResponse: ''
  },
  {
    id: 3,
    category: 'Behavioral STAR',
    focusArea: 'Leadership & Collaboration',
    levelBadge: 'Behavioral',
    question: 'Describe a situation where you had to push back against an aggressive product deadline or technical compromise. How did you communicate the tradeoffs?',
    refBadge: 'Leadership',
    priorityBadge: 'STAR Method',
    recommendedTime: '4-5 min',
    tips: 'Use Situation, Task, Action, Result. Quantify error budgets, technical debt risks, and business impact.',
    sampleAnswer: 'Frame the decision around objective data and risk management. Quantify the probability and customer cost of potential outages versus shipping incrementally, and propose a phased release plan that preserves velocity without sacrificing stability.',
    sampleKeywords: ['Risk assessment', 'Objective data', 'Phased delivery', 'Tradeoff communication'],
    defaultResponse: ''
  }
];

export function Interview() {
  const { jobs } = useJobs();

  const practiceDecks = useMemo(() => {
    if (jobs && jobs.length > 0) {
      const userDecks = jobs.map((j) => ({
        id: j._id,
        role: j.title || 'Software Engineer',
        company: j.company || 'Target Company',
        round: 'Target Role Calibration',
        title: `${j.company || 'Target Company'} Prep Deck`,
        desc: `AI-calibrated questions tailored specifically to ${j.title || 'Target Role'} requirements and extracted skills.`,
        count: `${j.analysis?.matchingSkills?.length || 5} Focus Areas`,
        metric: j.analysis?.matchScore ? `${j.analysis.matchScore}% Target Match` : 'Active Opportunity',
        icon: 'work',
        badge: 'Saved Opportunity',
        isUserJob: true
      }));
      return [...userDecks, ...BASE_PRACTICE_DECKS];
    }
    return BASE_PRACTICE_DECKS;
  }, [jobs]);

  const [selectedDeck, setSelectedDeck] = useState(BASE_PRACTICE_DECKS[0]);
  const [role, setRole] = useState(`${BASE_PRACTICE_DECKS[0].company} — ${BASE_PRACTICE_DECKS[0].role}`);
  const [questions, setQuestions] = useState(DEFAULT_QUESTIONS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('voice'); // 'voice' | 'code'
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [pauseCount, setPauseCount] = useState(0);
  const [waveformHeights, setWaveformHeights] = useState([4, 8, 12, 14, 9, 14, 16, 10, 7, 12, 14, 8, 11, 15, 10, 6, 4, 3, 2, 2]);
  const [micPermissionError, setMicPermissionError] = useState(null);
  const [showModelAnswer, setShowModelAnswer] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('javascript');
  const [showSwitchModal, setShowSwitchModal] = useState(false);
  const [pendingTab, setPendingTab] = useState(null);

  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState(null);

  // Audio and Speech Refs
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const streamRef = useRef(null);
  const animFrameRef = useRef(null);
  const recognitionRef = useRef(null);
  const silenceStartRef = useRef(null);
  const isRecordingRef = useRef(false);
  const isPausedRef = useRef(false);

  useEffect(() => {
    isRecordingRef.current = isRecording;
    isPausedRef.current = isPaused;
  }, [isRecording, isPaused]);

  useEffect(() => {
    if (practiceDecks.length > 0 && (!selectedDeck || !practiceDecks.find(d => d.id === selectedDeck.id))) {
      setSelectedDeck(practiceDecks[0]);
      setRole(`${practiceDecks[0].company} — ${practiceDecks[0].role}`);
    }
  }, [practiceDecks, selectedDeck]);

  const currentQ = questions[currentIndex] || questions[0];

  // Stop recording if active and clean up
  const stopRecording = () => {
    setIsRecording(false);
    setIsPaused(false);
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) {}
      recognitionRef.current = null;
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      try { audioCtxRef.current.close(); } catch (e) {}
      audioCtxRef.current = null;
    }
    setWaveformHeights([4, 8, 12, 14, 9, 14, 16, 10, 7, 12, 14, 8, 11, 15, 10, 6, 4, 3, 2, 2]);
  };

  const resetRecording = () => {
    stopRecording();
    setUserAnswer('');
    setRecordingSeconds(0);
    setPauseCount(0);
    setEvaluationResult(null);
  };

  const pauseRecording = () => {
    setIsPaused(true);
    setIsRecording(false);
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) {}
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
  };

  const startRecording = async () => {
    setMicPermissionError(null);
    try {
      // 1. Audio stream & Web Audio API analyser
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const audioCtx = new AudioCtx();
        audioCtxRef.current = audioCtx;
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        analyserRef.current = analyser;

        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const updateWaveform = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteFrequencyData(dataArray);

          const bars = [];
          const step = Math.max(1, Math.floor(dataArray.length / 20));
          let totalVol = 0;
          for (let i = 0; i < 20; i++) {
            const val = dataArray[i * step] || 0;
            totalVol += val;
            const h = Math.max(3, Math.min(22, Math.round((val / 255) * 20) + 3));
            bars.push(h);
          }
          setWaveformHeights(bars);

          const avgVol = totalVol / 20;
          const now = Date.now();
          if (avgVol < 10) {
            if (!silenceStartRef.current) {
              silenceStartRef.current = now;
            } else if (now - silenceStartRef.current > 1800) {
              setPauseCount((prev) => prev + 1);
              silenceStartRef.current = now;
            }
          } else {
            silenceStartRef.current = null;
          }

          animFrameRef.current = requestAnimationFrame(updateWaveform);
        };
        updateWaveform();
      }

      // 2. Web Speech API Speech Recognition
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRec) {
        const recognition = new SpeechRec();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        let initialTranscript = userAnswer;

        recognition.onresult = (event) => {
          let interimTranscript = '';
          let finalTranscript = '';
          for (let i = 0; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript + ' ';
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }
          const fullText = (initialTranscript ? initialTranscript.trim() + ' ' : '') + finalTranscript + interimTranscript;
          setUserAnswer(fullText);
        };

        recognition.onerror = (event) => {
          console.warn('Speech recognition warning:', event.error);
          if (event.error === 'not-allowed') {
            setMicPermissionError('Microphone access blocked. Please enable permissions.');
          }
        };

        recognition.onend = () => {
          if (isRecordingRef.current && !isPausedRef.current) {
            try { recognition.start(); } catch (e) {}
          }
        };

        try {
          recognition.start();
          recognitionRef.current = recognition;
        } catch (err) {
          console.warn('Could not start recognition:', err);
        }
      }

      setIsRecording(true);
      setIsPaused(false);
    } catch (err) {
      console.error('Microphone access failed:', err);
      setMicPermissionError('Microphone access denied or unavailable. You can type your answer directly in the box below.');
      setIsRecording(false);
      setIsPaused(false);
    }
  };

  const resumeRecording = () => {
    if (streamRef.current && audioCtxRef.current) {
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      if (analyserRef.current) {
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        const updateWaveform = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteFrequencyData(dataArray);
          const bars = [];
          const step = Math.max(1, Math.floor(dataArray.length / 20));
          let totalVol = 0;
          for (let i = 0; i < 20; i++) {
            const val = dataArray[i * step] || 0;
            totalVol += val;
            const h = Math.max(3, Math.min(22, Math.round((val / 255) * 20) + 3));
            bars.push(h);
          }
          setWaveformHeights(bars);
          animFrameRef.current = requestAnimationFrame(updateWaveform);
        };
        updateWaveform();
      }
      if (recognitionRef.current) {
        try { recognitionRef.current.start(); } catch (e) {}
      }
      setIsRecording(true);
      setIsPaused(false);
    } else {
      startRecording();
    }
  };

  // Clean up recording on unmount
  useEffect(() => {
    return () => {
      stopRecording();
    };
  }, []);

  // 5:00 countdown timer: stops recording when it hits 0 (300 seconds)
  useEffect(() => {
    let interval = null;
    if (isRecording && activeTab === 'voice' && !isPaused) {
      interval = setInterval(() => {
        setRecordingSeconds((prev) => {
          if (prev >= 300) {
            stopRecording();
            return 300;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording, activeTab, isPaused]);

  const timeRemaining = Math.max(0, 300 - recordingSeconds);

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainder.toString().padStart(2, '0')}`;
  };

  const wordCount = useMemo(() => {
    return userAnswer.trim() ? userAnswer.trim().split(/\s+/).filter(Boolean).length : 0;
  }, [userAnswer]);

  const currentWpm = useMemo(() => {
    if (recordingSeconds < 4 || wordCount === 0) return 0;
    return Math.round(wordCount / (recordingSeconds / 60));
  }, [recordingSeconds, wordCount]);

  const isTechnicalQuestion = useMemo(() => {
    const text = `${currentQ?.category || ''} ${currentQ?.focusArea || ''} ${currentQ?.question || ''}`;
    return /technical|system design|architecture|code|coding|frontend|backend|devops|database|algorithm|scalability|performance|latency/i.test(text);
  }, [currentQ]);

  const lineNumbers = useMemo(() => {
    const count = userAnswer.split('\n').length;
    return Array.from({ length: Math.max(8, count) }, (_, i) => i + 1);
  }, [userAnswer]);

  const handleTabSwitch = (newTab) => {
    if (newTab === activeTab) return;
    if (userAnswer.trim().length > 0 || isRecording) {
      setPendingTab(newTab);
      setShowSwitchModal(true);
    } else {
      setActiveTab(newTab);
    }
  };

  const confirmTabSwitch = () => {
    if (isRecording) {
      stopRecording();
    }
    setUserAnswer('');
    setEvaluationResult(null);
    setRecordingSeconds(0);
    setPauseCount(0);
    if (pendingTab) {
      setActiveTab(pendingTab);
      setPendingTab(null);
    }
    setShowSwitchModal(false);
  };

  const cancelTabSwitch = () => {
    setShowSwitchModal(false);
    setPendingTab(null);
  };

  const handleCodeKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart, selectionEnd, value } = e.target;
      const newValue = value.substring(0, selectionStart) + '  ' + value.substring(selectionEnd);
      setUserAnswer(newValue);
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = selectionStart + 2;
      }, 0);
    }
  };

  const handleSelectDeck = (deck) => {
    if (isRecording) stopRecording();
    setSelectedDeck(deck);
    setRole(`${deck.company} — ${deck.role}`);
    setUserAnswer('');
    setRecordingSeconds(0);
    setPauseCount(0);
    setEvaluationResult(null);
    handleRegenerateQuestions(deck.role, deck.company);
  };

  const handleRegenerateQuestions = async (targetRole = selectedDeck.role, targetCompany = selectedDeck.company) => {
    if (isRecording) stopRecording();
    setLoadingQuestions(true);
    try {
      const res = await aiService.generateInterviewQuestions(targetRole, targetCompany, 'Mid-Senior Level');
      if (res.questions && res.questions.length > 0) {
        const formatted = res.questions.map((q, idx) => ({
          id: idx + 1,
          category: q.category || 'Technical & Behavioral Rubric',
          focusArea: q.focusArea || 'Core Competency',
          levelBadge: 'Target Level',
          question: q.question,
          refBadge: `Ref: ${targetCompany}`,
          priorityBadge: 'Target Prompt',
          recommendedTime: '4-6 min',
          tips: q.tips || 'Maintain structured communication and quantify tradeoffs.',
          sampleAnswer: q.sampleAnswer || 'Provide a structured STAR breakdown emphasizing scalable architecture and verifiable outcomes.',
          sampleKeywords: ['Scalability', 'Architecture', 'Tradeoff Analysis', 'Consensus'],
          defaultResponse: ''
        }));
        setQuestions(formatted);
        setCurrentIndex(0);
        setUserAnswer('');
        setRecordingSeconds(0);
        setPauseCount(0);
        setEvaluationResult(null);
      }
    } catch (err) {
      console.warn('Backend question generator fallback active:', err);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleEvaluateAnswer = async () => {
    if (!userAnswer.trim() || evaluating) return;
    if (isRecording) {
      stopRecording();
    }
    setEvaluating(true);
    try {
      const timingData = activeTab === 'voice' ? {
        duration: recordingSeconds,
        wpm: currentWpm,
        pauseCount: pauseCount
      } : null;

      const res = await aiService.evaluateInterviewAnswer(
        currentQ.question,
        userAnswer.trim(),
        currentQ.category,
        activeTab === 'voice' ? 'voice' : 'text',
        timingData
      );

      const score = res.overallScore ?? 75;
      const breakdown = res.starBreakdown || {};

      setEvaluationResult({
        overallScore: score,
        mode: activeTab === 'voice' ? 'voice' : 'text',
        tier: score >= 80 ? 'Strong Candidate' : score >= 65 ? 'Competitive Candidate' : 'Needs Optimization',
        subText: score >= 80 ? 'High Rubric Fit' : 'Moderate Rubric Fit',
        benchmarkText: `Evaluated against STAR competency standards for ${selectedDeck.company}.`,
        scores: {
          techDepth: breakdown.actionScore ?? score,
          relevance: breakdown.taskScore ?? score,
          starRigor: breakdown.situationScore ?? score,
          tradeoffs: breakdown.resultScore ?? (score > 10 ? score - 5 : score),
          pacing: activeTab === 'voice' ? (res.pacingScore ?? 80) : null
        },
        timing: timingData,
        strengths: res.strengths && res.strengths.length > 0
          ? res.strengths
          : ['Demonstrated clear situational structure and logical reasoning.'],
        calibrationGap: res.missingElements && res.missingElements.length > 0
          ? res.missingElements.join(' ')
          : 'Could deepen quantitative outcomes and specific architectural tradeoffs.',
        suggestedL5Snippet: res.suggestedImprovement || currentQ.sampleAnswer
          ? `“${res.suggestedImprovement || currentQ.sampleAnswer}”`
          : '“To optimize delivery, clearly articulate metrics, concrete action items, and measurable business outcomes.”'
      });
    } catch (err) {
      console.error('Evaluation failed:', err);
    } finally {
      setEvaluating(false);
    }
  };

  const currentScore = evaluationResult?.overallScore || 0;
  const strokeDashoffset = 251.2 - (251.2 * currentScore) / 100;
  const totalQuestions = questions.length;
  const progressPercent = totalQuestions > 0 ? Math.round(((currentIndex + 1) / totalQuestions) * 100) : 0;

  return (
    <AppLayout>
      <div className="w-full min-h-screen">
        {/* ========================================================================= */}
        {/* DESKTOP VIEW (Visible on md & up)                                        */}
        {/* ========================================================================= */}
        <div className="hidden md:flex flex-col w-full pb-16">
          {/* Top Session Bar / Header Context */}
          <section className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2 pb-6 border-b border-border-subtle/40">
            <div className="flex flex-col max-w-2xl">
              <div className="flex items-center gap-2 text-text-secondary font-caption text-xs uppercase tracking-wider mb-1">
                <span className="inline-block w-2 h-2 rounded-full bg-secondary"></span>
                <span className="font-semibold">AI Rubric Engine v4.8 Calibrated</span>
              </div>
              <h1 className="font-headline-lg text-2xl lg:text-3xl font-bold text-text-primary tracking-tight">
                Interview Prep &amp; Simulator
              </h1>
              <p className="font-body-base text-sm text-text-secondary mt-1">
                Practice role-specific technical, behavioral, and system design questions calibrated with real-time AI rubric scoring.
              </p>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-3 self-start md:self-auto flex-wrap">
              <div className="relative inline-flex items-center">
                <select
                  value={selectedDeck.id}
                  onChange={(e) => {
                    const matched = practiceDecks.find((d) => d.id === e.target.value);
                    if (matched) handleSelectDeck(matched);
                  }}
                  className="appearance-none bg-surface-container-lowest text-text-primary text-xs font-semibold py-2.5 pl-4 pr-10 rounded-full shadow-sm cursor-pointer hover:bg-surface-container focus:outline-none border border-border-subtle transition-colors"
                >
                  {practiceDecks.map((deck) => (
                    <option key={deck.id} value={deck.id}>
                      {deck.company} — {deck.role}
                    </option>
                  ))}
                </select>
                <span className="material-symbols-outlined absolute right-3 pointer-events-none text-text-secondary text-[20px]">
                  expand_more
                </span>
              </div>

              <button
                onClick={() => handleRegenerateQuestions()}
                disabled={loadingQuestions}
                className="flex items-center gap-2 bg-surface-dark hover:bg-primary-container text-on-primary px-5 py-2.5 rounded-full text-xs font-semibold shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-hero-mint text-[18px]">
                  {loadingQuestions ? 'sync' : 'auto_awesome'}
                </span>
                <span>{loadingQuestions ? 'Generating...' : 'Generate New Plan'}</span>
              </button>
            </div>
          </section>

          {/* Main Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full mt-6">
            {/* LEFT MAIN COLUMN: Interactive Practice & Question Console (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {/* Primary Question Bento Card */}
              <div className="bg-surface-container-lowest rounded-2xl border border-border-subtle shadow-sm p-6 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute -right-16 -top-16 w-52 h-52 rounded-full bg-secondary-container/20 blur-3xl pointer-events-none"></div>

                {/* Question Meta / Progress Bar */}
                <div className="flex flex-col gap-2 mb-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-title-sm text-sm font-bold text-text-primary">
                        Question {currentIndex + 1} of {totalQuestions}
                      </span>
                      <span className="text-text-tertiary">/</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-text-primary font-semibold text-xs">
                        {currentQ.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-hero-mint animate-pulse"></span>
                      <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-semibold text-xs">
                        {currentQ.levelBadge}
                      </span>
                    </div>
                  </div>

                  {/* Segmented Progress Bar */}
                  <div className="flex gap-1.5 w-full mt-1">
                    {questions.map((_, i) => (
                      <div
                        key={i}
                        onClick={() => setCurrentIndex(i)}
                        className={`h-1.5 flex-1 rounded-full cursor-pointer transition-colors ${
                          i < currentIndex
                            ? 'bg-surface-dark'
                            : i === currentIndex
                            ? 'bg-hero-mint'
                            : 'bg-surface-container'
                        }`}
                        title={`Question ${i + 1}`}
                      ></div>
                    ))}
                  </div>
                </div>

                {/* Question Prompt Banner */}
                <div className="p-4 rounded-xl bg-surface-container-low mb-5 border border-border-subtle">
                  <div className="flex items-center gap-2 mb-2 text-text-secondary font-caption text-xs">
                    <span className="material-symbols-outlined text-[16px] text-secondary">verified</span>
                    <span>Calibrated for {selectedDeck.company} · {currentQ.refBadge}</span>
                  </div>
                  <h2 className="font-headline-md text-lg lg:text-xl font-bold text-text-primary leading-snug">
                    “{currentQ.question}”
                  </h2>
                </div>

                {/* Input Mode Switcher Tabs */}
                <div className="flex items-center justify-between border-b border-surface-container pb-3 mb-4">
                  <div className="inline-flex p-1 rounded-full bg-surface-container text-text-secondary">
                    <button
                      onClick={() => handleTabSwitch('voice')}
                      className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        activeTab === 'voice'
                          ? 'bg-surface-dark text-on-primary shadow-sm'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      <span className={`material-symbols-outlined text-[16px] ${activeTab === 'voice' ? 'text-hero-mint' : ''}`}>
                        mic
                      </span>
                      <span>Voice Recording Mode</span>
                    </button>
                    <button
                      onClick={() => handleTabSwitch('code')}
                      className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        activeTab === 'code'
                          ? 'bg-surface-dark text-on-primary shadow-sm'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">code</span>
                      <span>Text / Code Sandbox</span>
                    </button>
                  </div>
                  <div className="hidden sm:flex items-center gap-2 text-xs font-medium">
                    {activeTab === 'voice' ? (
                      <span className="flex items-center gap-1 text-hero-mint font-semibold bg-surface-container px-2.5 py-1 rounded-full">
                        <span className="material-symbols-outlined text-[14px]">timer</span>
                        <span>{formatTimer(timeRemaining)} remaining</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-text-tertiary">
                        <span className="material-symbols-outlined text-[14px]">edit_note</span>
                        <span>{wordCount} words written</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Voice Mode Content */}
                {activeTab === 'voice' && (
                  <div className="flex flex-col gap-4">
                    {/* Microphone Permission Warning if blocked */}
                    {micPermissionError && (
                      <div className="p-3 bg-warning-pill-bg border border-warning-amber/30 text-text-primary rounded-xl text-xs flex items-center gap-2">
                        <span className="material-symbols-outlined text-warning-amber text-[18px]">warning</span>
                        <span>{micPermissionError}</span>
                      </div>
                    )}

                    {/* Audio Waveform Visualizer Container */}
                    <div className="bg-surface-dark rounded-xl p-5 text-on-primary flex flex-col justify-between shadow-inner relative overflow-hidden">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <span className={`inline-block w-2.5 h-2.5 rounded-full ${
                            isRecording ? 'bg-hero-mint animate-ping' : isPaused ? 'bg-warning-amber' : 'bg-text-tertiary'
                          }`}></span>
                          <span className="font-caption text-xs text-text-tertiary uppercase tracking-wider font-semibold">
                            {isRecording ? 'Live Input Stream' : isPaused ? 'Stream Paused' : 'Ready to Record'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-hero-mint">
                          <span className="font-bold text-sm text-on-primary">{formatTimer(timeRemaining)}</span>
                          <span className="text-text-secondary">/ 05:00 cap</span>
                        </div>
                      </div>

                      {/* Waveform Visualization */}
                      <div className="h-16 flex items-center justify-between gap-1.5 px-2">
                        {waveformHeights.map((height, idx) => (
                          <span
                            key={idx}
                            style={{ height: `${Math.max(6, height * 2.8)}px` }}
                            className={`w-1.5 rounded-full transition-all duration-150 ${
                              isRecording
                                ? idx % 3 === 0
                                  ? 'bg-hero-mint animate-pulse'
                                  : 'bg-hero-mint/80'
                                : isPaused
                                ? 'bg-warning-amber/60'
                                : 'bg-surface-container/40'
                            }`}
                          ></span>
                        ))}
                      </div>

                      {/* Audio Footnote & Telemetry */}
                      <div className="flex items-center justify-between mt-3 pt-2 text-text-tertiary text-xs border-t border-surface-container/20">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">graphic_eq</span>
                          44.1 kHz · Dual Mic Noise Reduction Active
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="text-hero-mint font-medium">
                            {currentWpm > 0 ? `${currentWpm} WPM` : 'Normal cadence'}
                          </span>
                          {pauseCount > 0 && (
                            <span className="text-text-secondary">
                              {pauseCount} {pauseCount === 1 ? 'pause' : 'pauses'} detected
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Real-time Speech Transcript with Detected Keywords */}
                    <div className="p-4 rounded-xl bg-surface-container-low border border-border-subtle flex flex-col gap-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="font-title-sm text-xs font-bold text-text-primary">
                            Live Speech Transcription &amp; Response
                          </span>
                          <span className="text-[10px] bg-hero-mint/10 text-hero-mint px-2 py-0.5 rounded-full font-medium">
                            Editable
                          </span>
                        </div>
                        <span className="text-xs font-medium text-text-secondary bg-surface-container px-2 py-0.5 rounded-full">
                          {wordCount} Words Captured
                        </span>
                      </div>

                      <textarea
                        rows={5}
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        placeholder="Click 'Start Recording' and speak your STAR answer, or type and edit directly here..."
                        className="w-full p-3 bg-surface-container-lowest border border-border-subtle rounded-xl text-xs text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-secondary leading-relaxed resize-none font-sans"
                      />

                      <div className="flex items-center justify-between text-[11px] text-text-tertiary pt-0.5">
                        <span>Transcribed live via Web Speech API. Click anywhere in the box to edit or correct.</span>
                        {currentQ.sampleKeywords && currentQ.sampleKeywords.length > 0 && (
                          <div className="flex items-center gap-1 flex-wrap">
                            <span className="text-[10px]">Keywords:</span>
                            {currentQ.sampleKeywords.slice(0, 3).map((tag, idx) => (
                              <span
                                key={idx}
                                className="bg-secondary-container text-on-secondary-container font-semibold text-[10px] px-1.5 py-0.5 rounded"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Text / Code Sandbox Container */}
                {activeTab === 'code' && (
                  <div className="flex flex-col gap-4">
                    {isTechnicalQuestion ? (
                      /* Technical / System Design Code Editor */
                      <div className="bg-surface-dark rounded-xl border border-border-subtle overflow-hidden flex flex-col shadow-inner">
                        {/* Editor Top Bar */}
                        <div className="flex items-center justify-between px-4 py-2.5 bg-surface-container-lowest/10 border-b border-surface-container/20 text-text-tertiary text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-error/60"></span>
                            <span className="w-2.5 h-2.5 rounded-full bg-warning-amber/60"></span>
                            <span className="w-2.5 h-2.5 rounded-full bg-success-green/60"></span>
                            <select
                              value={codeLanguage}
                              onChange={(e) => setCodeLanguage(e.target.value)}
                              className="bg-surface-dark text-text-primary text-[11px] font-mono rounded px-2 py-0.5 border border-border-subtle focus:outline-none ml-2 cursor-pointer"
                            >
                              <option value="javascript">solution.js (JavaScript / TypeScript)</option>
                              <option value="python">solution.py (Python)</option>
                              <option value="sql">schema.sql (SQL / Database)</option>
                              <option value="go">main.go (Golang)</option>
                              <option value="architecture">architecture_notes.txt (System Design)</option>
                            </select>
                          </div>
                          <div className="flex items-center gap-3 text-[11px]">
                            <span className="text-text-tertiary">Tab to indent</span>
                            <span className="bg-surface-container px-2 py-0.5 rounded text-hero-mint font-mono">
                              {lineNumbers.length} lines · {wordCount} words
                            </span>
                          </div>
                        </div>

                        {/* Editor Code Area with Line Numbers Gutter */}
                        <div className="flex p-3 font-mono text-xs text-on-primary min-h-[220px]">
                          <div className="text-text-tertiary select-none text-right pr-3 border-r border-surface-container/30 flex flex-col leading-relaxed">
                            {lineNumbers.map((n) => (
                              <span key={n} className="leading-relaxed">{n}</span>
                            ))}
                          </div>
                          <textarea
                            rows={10}
                            value={userAnswer}
                            onChange={(e) => setUserAnswer(e.target.value)}
                            onKeyDown={handleCodeKeyDown}
                            className="w-full pl-3 bg-transparent text-hero-mint font-mono text-xs focus:outline-none resize-none leading-relaxed"
                            placeholder="// Write your technical solution, algorithm, system design schema, or architectural tradeoffs here...&#10;// Tab key indents 2 spaces automatically."
                          />
                        </div>
                      </div>
                    ) : (
                      /* Behavioral / STAR Structured Response Workspace */
                      <div className="p-4 rounded-xl bg-surface-container-low border border-border-subtle flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[18px] text-secondary">psychology</span>
                            <span className="font-title-sm text-xs font-bold text-text-primary">
                              Behavioral STAR Method Sandbox
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs font-medium text-text-secondary">
                            <span className="bg-surface-container px-2.5 py-0.5 rounded-full">
                              {wordCount} words (~{Math.max(1, Math.round(wordCount / 130))} min speaking time)
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-4 gap-2 text-[11px] text-text-secondary bg-surface-container-lowest p-2 rounded-lg border border-border-subtle">
                          <div><strong className="text-hero-mint">S:</strong> Situation / Context</div>
                          <div><strong className="text-hero-mint">T:</strong> Task / Goal</div>
                          <div><strong className="text-hero-mint">A:</strong> Action Taken</div>
                          <div><strong className="text-hero-mint">R:</strong> Result / Metric</div>
                        </div>

                        <textarea
                          rows={8}
                          value={userAnswer}
                          onChange={(e) => setUserAnswer(e.target.value)}
                          placeholder="[Situation & Task]: What was the situation, challenge, or requirement?&#10;&#10;[Action]: What specific actions did you lead or implement? What tradeoffs did you consider?&#10;&#10;[Result]: What was the measurable impact, latency reduction, or team outcome?"
                          className="w-full p-3 bg-surface-container-lowest border border-border-subtle rounded-xl text-xs text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-secondary leading-relaxed resize-none"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Action Control Row */}
                <div className="flex items-center justify-between flex-wrap gap-3 pt-4 mt-4 border-t border-surface-container">
                  <div className="flex items-center gap-2">
                    {activeTab === 'voice' ? (
                      <>
                        <button
                          onClick={() => {
                            if (isRecording) {
                              pauseRecording();
                            } else if (isPaused) {
                              resumeRecording();
                            } else {
                              startRecording();
                            }
                          }}
                          className={`flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-xs transition-all ${
                            isRecording
                              ? 'bg-error-container text-on-error-container hover:opacity-90'
                              : isPaused
                              ? 'bg-warning-pill-bg text-warning-amber hover:opacity-90'
                              : 'bg-surface-container text-text-primary hover:bg-surface-container-high'
                          }`}
                        >
                          <span className={`w-2.5 h-2.5 rounded-full ${
                            isRecording ? 'bg-error animate-ping' : isPaused ? 'bg-warning-amber' : 'bg-hero-mint'
                          }`}></span>
                          <span>
                            {isRecording ? 'Pause Recording' : isPaused ? 'Resume Recording' : 'Start Recording'}
                          </span>
                        </button>

                        {(recordingSeconds > 0 || userAnswer.trim()) && (
                          <button
                            onClick={resetRecording}
                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-text-secondary text-xs font-semibold transition-all"
                            title="Reset Recording and Clear Answer"
                          >
                            <span className="material-symbols-outlined text-[16px]">restart_alt</span>
                            <span>Reset</span>
                          </button>
                        )}
                      </>
                    ) : (
                      userAnswer.trim() && (
                        <button
                          onClick={() => setUserAnswer('')}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-text-secondary text-xs font-semibold transition-all"
                          title="Clear current text"
                        >
                          <span className="material-symbols-outlined text-[16px]">clear_all</span>
                          <span>Clear Text</span>
                        </button>
                      )
                    )}

                    <button
                      onClick={() => setShowModelAnswer(!showModelAnswer)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-text-primary text-xs font-semibold transition-all"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        {showModelAnswer ? 'visibility_off' : 'visibility'}
                      </span>
                      <span>{showModelAnswer ? 'Hide Model Answer' : 'Reveal Model Answer'}</span>
                    </button>
                  </div>

                  <button
                    onClick={handleEvaluateAnswer}
                    disabled={evaluating || !userAnswer.trim()}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-surface-dark hover:bg-primary-container text-on-primary text-xs font-bold shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span className="material-symbols-outlined text-hero-mint text-[18px]">
                      {evaluating ? 'refresh' : 'bolt'}
                    </span>
                    <span>{evaluating ? 'Analyzing Rubric...' : 'Submit for AI Scoring'}</span>
                  </button>
                </div>
              </div>

              {/* Collapsible Model Answer Drawer */}
              {showModelAnswer && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-surface-container-lowest rounded-2xl p-5 border border-border-subtle shadow-sm"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-title-sm text-xs font-bold text-text-primary flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-hero-mint text-[20px]">school</span>
                      {selectedDeck.company} {selectedDeck.role} Calibrated Answer
                    </span>
                    <span className="text-xs text-text-secondary">Expected Length: 3-4 mins</span>
                  </div>
                  <p className="font-body-base text-xs text-text-secondary leading-relaxed mb-3">
                    “{currentQ.sampleAnswer}”
                  </p>
                  {currentQ.sampleKeywords && currentQ.sampleKeywords.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {currentQ.sampleKeywords.map((tag, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-full bg-surface-container font-semibold text-xs text-text-primary">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            {/* RIGHT COLUMN: Real-time AI Feedback & Diagnostic Rubric (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              {evaluationResult ? (
                <>
                  {/* Overall Performance Hero Card */}
                  <div className="bg-surface-container-lowest rounded-2xl border border-border-subtle shadow-sm p-6 flex flex-col">
                    <div className="flex items-center justify-between pb-3">
                      <div className="flex flex-col">
                        <span className="font-caption text-xs text-text-secondary uppercase tracking-wider font-semibold">
                          Live Evaluation
                        </span>
                        <h3 className="font-title-sm text-sm font-bold text-text-primary">AI Diagnostic Rubric</h3>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-success-pill-bg text-success-green font-bold text-xs flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">check_circle</span> Calibrated
                      </span>
                    </div>

                    {/* Score Ring and Tier Display */}
                    <div className="flex items-center gap-4 py-3">
                      <div className="relative w-24 h-24 flex items-center justify-center flex-shrink-0">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                          <circle
                            className="text-surface-container"
                            cx="50"
                            cy="50"
                            fill="transparent"
                            r="40"
                            stroke="currentColor"
                            strokeWidth="8"
                          ></circle>
                          <circle
                            className="text-hero-mint transition-all duration-1000"
                            cx="50"
                            cy="50"
                            fill="transparent"
                            r="40"
                            stroke="currentColor"
                            strokeDasharray="251.2"
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                            strokeWidth="8"
                          ></circle>
                        </svg>
                        <div className="absolute flex flex-col items-center justify-center">
                          <span className="font-metric-display text-2xl font-bold text-text-primary leading-none">
                            {currentScore}
                          </span>
                          <span className="font-caption text-[10px] text-text-secondary">/ 100</span>
                        </div>
                      </div>

                      <div className="flex flex-col justify-center">
                        <span className="font-title-sm text-sm font-bold text-text-primary">
                          {evaluationResult.tier}
                        </span>
                        <span className="font-caption text-xs text-success-green font-semibold">
                          {evaluationResult.subText}
                        </span>
                        <p className="font-caption text-xs text-text-secondary mt-1 leading-snug">
                          {evaluationResult.benchmarkText}
                        </p>
                      </div>
                    </div>

                    {/* 5-Category Radar / Progress Bars */}
                    <div className="flex flex-col gap-3 pt-3 border-t border-surface-container">
                      {/* Technical Accuracy */}
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-text-primary">Technical Depth</span>
                          <span className="font-bold text-text-primary">{evaluationResult.scores.techDepth}%</span>
                        </div>
                        <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                          <div
                            className="h-full bg-hero-mint rounded-full transition-all duration-700"
                            style={{ width: `${evaluationResult.scores.techDepth}%` }}
                          ></div>
                        </div>
                        <span className="text-[11px] text-text-secondary">
                          {evaluationResult.scores.techDepth >= 80 ? 'Demonstrated strong depth in technical architecture and design' : 'Elaborate further on architectural choices and system primitives'}
                        </span>
                      </div>

                      {/* Relevance to JD */}
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-text-primary">Relevance to JD &amp; Scope</span>
                          <span className="font-bold text-text-primary">{evaluationResult.scores.relevance}%</span>
                        </div>
                        <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                          <div
                            className="h-full bg-hero-mint rounded-full transition-all duration-700"
                            style={{ width: `${evaluationResult.scores.relevance}%` }}
                          ></div>
                        </div>
                        <span className="text-[11px] text-text-secondary">
                          {evaluationResult.scores.relevance >= 80 ? `Directly aligns with ${selectedDeck.company} role competencies` : `Target closer alignment with ${selectedDeck.role} specific requirements`}
                        </span>
                      </div>

                      {/* Communication & Clarity */}
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-text-primary">Communication &amp; STAR Rigor</span>
                          <span className="font-bold text-text-primary">{evaluationResult.scores.starRigor}%</span>
                        </div>
                        <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                          <div
                            className="h-full bg-hero-mint rounded-full transition-all duration-700"
                            style={{ width: `${evaluationResult.scores.starRigor}%` }}
                          ></div>
                        </div>
                        <span className="text-[11px] text-text-secondary">
                          {evaluationResult.scores.starRigor >= 80 ? 'Structured STAR progression with clear situation-to-outcome mapping' : 'Strengthen the structured STAR narrative and concrete individual actions'}
                        </span>
                      </div>

                      {/* Structural Rigor */}
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-text-primary">Tradeoff &amp; Fallback Analysis</span>
                          <span className="font-bold text-text-primary">{evaluationResult.scores.tradeoffs}%</span>
                        </div>
                        <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                          <div
                            className="h-full bg-hero-mint rounded-full transition-all duration-700"
                            style={{ width: `${evaluationResult.scores.tradeoffs}%` }}
                          ></div>
                        </div>
                        <span className="text-[11px] text-text-secondary">
                          {evaluationResult.scores.tradeoffs >= 80 ? 'Thorough tradeoff evaluation and boundary analysis' : 'Discuss alternative approaches, edge cases, and architectural tradeoffs'}
                        </span>
                      </div>

                      {/* Delivery Confidence */}
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-text-primary">Delivery &amp; Cohesion</span>
                          <span className={`font-bold ${evaluationResult.scores.pacing === null ? 'text-text-tertiary bg-surface-container px-2 py-0.5 rounded text-[11px]' : 'text-text-primary'}`}>
                            {evaluationResult.scores.pacing === null ? 'N/A' : `${evaluationResult.scores.pacing}%`}
                          </span>
                        </div>
                        <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${
                              evaluationResult.scores.pacing === null ? 'bg-transparent' : 'bg-secondary-container'
                            }`}
                            style={{ width: `${evaluationResult.scores.pacing ?? 0}%` }}
                          ></div>
                        </div>
                        <span className="text-[11px] text-text-secondary">
                          {evaluationResult.scores.pacing === null
                            ? 'Pacing & speech delivery cadence are evaluated exclusively in Voice Recording Mode.'
                            : evaluationResult.scores.pacing >= 80
                            ? `Articulate pacing (${evaluationResult.timing?.wpm || 140} WPM) and confident cadence`
                            : 'Focus on clear technical articulation and minimizing pauses between points'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Real-Time Feedback Cards: Strengths vs Opportunities */}
                  <div className="grid grid-cols-1 gap-4">
                    {/* What You Did Well */}
                    <div className="bg-surface-container-lowest rounded-2xl p-5 border border-border-subtle shadow-sm">
                      <div className="flex items-center gap-2 mb-2 text-success-green">
                        <span className="material-symbols-outlined text-[20px]">check_circle</span>
                        <span className="font-title-sm text-xs font-bold text-text-primary">Strengths Identified</span>
                      </div>
                      <ul className="flex flex-col gap-2 text-xs text-text-secondary">
                        {evaluationResult.strengths.map((str, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-success-green font-bold">✓</span>
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Areas for Improvement */}
                    <div className="bg-surface-container-lowest rounded-2xl p-5 border border-border-subtle shadow-sm">
                      <div className="flex items-center gap-2 mb-2 text-warning-amber">
                        <span className="material-symbols-outlined text-[20px]">warning</span>
                        <span className="font-title-sm text-xs font-bold text-text-primary">Key Calibration Gap</span>
                      </div>
                      <p className="font-body-base text-xs text-text-secondary leading-relaxed">
                        {evaluationResult.calibrationGap}
                      </p>
                    </div>

                    {/* Suggested Stronger Answer Extract */}
                    <div className="bg-surface-dark rounded-2xl p-5 text-on-primary shadow-sm flex flex-col gap-2">
                      <div className="flex items-center justify-between text-xs text-hero-mint">
                        <span className="flex items-center gap-1 font-semibold">
                          <span className="material-symbols-outlined text-[16px]">psychology</span>
                          AI Suggested Model Phrasing
                        </span>
                        <span className="text-text-tertiary">Iterative Polish</span>
                      </div>
                      <p className="font-body-base text-xs text-surface-container leading-relaxed italic">
                        {evaluationResult.suggestedL5Snippet}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                /* Clean Empty Ready State when no answer has been submitted yet */
                <div className="bg-surface-container-lowest rounded-2xl border border-border-subtle shadow-sm p-8 flex flex-col items-center justify-center text-center gap-4 min-h-[420px]">
                  <div className="w-16 h-16 rounded-2xl bg-surface-container flex items-center justify-center text-secondary">
                    <span className="material-symbols-outlined text-[32px]">analytics</span>
                  </div>
                  <div className="flex flex-col gap-1 max-w-sm">
                    <h3 className="font-title-sm text-base font-bold text-text-primary">
                      AI Diagnostic Rubric Ready
                    </h3>
                    <p className="font-body-base text-xs text-text-secondary leading-relaxed">
                      Record or type your response to Question {currentIndex + 1} and click <span className="font-semibold text-text-primary">Submit for AI Scoring</span> to receive your real-time calibrated evaluation, STAR breakdown, and coaching suggestions.
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container text-text-tertiary text-xs">
                    <span className="material-symbols-outlined text-[14px] text-hero-mint">verified</span>
                    <span>Calibrated for {selectedDeck.company} — {selectedDeck.role}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* BOTTOM SECTION: Targeted Question Packs & Next Sessions */}
          <section className="mt-10 flex flex-col gap-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="font-headline-md text-lg font-bold text-text-primary">
                  Tailored Interview Practice Decks
                </h3>
                <p className="font-body-base text-xs text-text-secondary">
                  Recommended based on your target company rubric gaps and active job applications.
                </p>
              </div>
              <button className="text-xs font-bold text-secondary hover:text-on-secondary-container transition-colors flex items-center gap-1">
                <span>Active Track: {selectedDeck.role}</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>

            {/* 3-Up Bento Card Deck */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {practiceDecks.slice(0, 3).map((deck) => {
                const isSelected = selectedDeck.id === deck.id;
                return (
                  <div
                    key={deck.id}
                    onClick={() => handleSelectDeck(deck)}
                    className={`bg-surface-container-lowest rounded-2xl p-5 border shadow-sm flex flex-col justify-between hover:shadow-md transition-all group cursor-pointer ${
                      isSelected ? 'border-secondary ring-1 ring-secondary/20' : 'border-border-subtle'
                    }`}
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-text-primary">
                          <span className="material-symbols-outlined text-[22px]">{deck.icon}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-semibold text-xs">
                          {deck.count}
                        </span>
                      </div>
                      <h4 className="font-title-sm text-sm font-bold text-text-primary group-hover:text-secondary transition-colors">
                        {deck.title}
                      </h4>
                      <p className="font-body-base text-xs text-text-secondary line-clamp-3">
                        {deck.desc}
                      </p>
                    </div>

                    <div className="pt-3 mt-4 border-t border-surface-container flex items-center justify-between">
                      <div className="flex items-center gap-1 text-text-secondary text-xs font-medium">
                        <span className="material-symbols-outlined text-[16px] text-hero-mint">trending_up</span>
                        <span>{deck.metric}</span>
                      </div>
                      <span className="material-symbols-outlined text-text-tertiary group-hover:translate-x-1 transition-transform">
                        arrow_forward
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* ========================================================================= */}
        {/* MOBILE VIEW (Visible on < md)                                            */}
        {/* ========================================================================= */}
        <div className="block md:hidden w-full space-y-4 pb-20 pt-1">
          {/* Role Meta & Calibration Banner */}
          <section className="flex flex-col space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <button
                onClick={() => handleRegenerateQuestions()}
                className="inline-flex items-center gap-1.5 bg-surface-container-lowest px-3 py-1.5 rounded-full shadow-sm active:scale-95 transition-transform border border-border-subtle"
                type="button"
              >
                <span className="w-2 h-2 rounded-full bg-hero-mint"></span>
                <span className="font-title-sm text-xs font-semibold text-text-primary">
                  {selectedDeck.company} — {selectedDeck.role}
                </span>
                <span className="material-symbols-outlined text-[16px] text-text-secondary">expand_more</span>
              </button>

              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high text-[11px] font-semibold text-on-surface-variant font-label-pill">
                  <span className="material-symbols-outlined text-[13px] text-secondary">tune</span>
                  Rubric v4.8
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-fixed text-[11px] font-semibold font-label-pill">
                  {selectedDeck.track || selectedDeck.role}
                </span>
              </div>
            </div>

            {/* Progress Indicator */}
            <div className="bg-surface-container-lowest p-3 rounded-2xl shadow-sm border border-border-subtle flex flex-col space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-text-secondary">
                <span className="font-bold text-text-primary">
                  Question {currentIndex + 1} of {totalQuestions}
                </span>
                <span>{currentQ.category} • {progressPercent}% Done</span>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden flex">
                <div
                  className="h-full bg-surface-dark rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>
          </section>

          {/* Interview Question Card */}
          <section className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-border-subtle flex flex-col space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center text-text-primary">
                  <span className="material-symbols-outlined text-[17px]">psychology</span>
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                  {currentQ.category}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] text-text-tertiary bg-surface-container-low px-2 py-0.5 rounded-full">
                <span className="material-symbols-outlined text-[12px]">link</span> {currentQ.refBadge}
              </span>
            </div>

            <h1 className="font-headline-hero-mobile text-lg font-bold text-text-primary tracking-tight leading-snug">
              {currentQ.question}
            </h1>

            <div className="flex items-center gap-2 pt-1 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-pill-bg text-success-green text-[11px] font-semibold">
                <span className="material-symbols-outlined text-[13px]">verified</span> High Priority Prompt
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-low text-text-secondary text-[11px]">
                <span className="material-symbols-outlined text-[13px]">timer</span> Recommended: 4-6 min
              </span>
            </div>
          </section>

          {/* Interactive Recording / Simulator Console */}
          <section className="flex flex-col space-y-3">
            {/* Segmented Mode Control */}
            <div className="p-1 bg-surface-container-high rounded-full flex items-center shadow-inner self-start">
              <button
                onClick={() => handleTabSwitch('voice')}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  activeTab === 'voice'
                    ? 'bg-surface-dark text-on-primary shadow-sm'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
                type="button"
              >
                <span className={`material-symbols-outlined text-[15px] ${activeTab === 'voice' ? 'text-hero-mint' : ''}`}>
                  mic
                </span>
                Voice Recording Mode
              </button>
              <button
                onClick={() => handleTabSwitch('code')}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  activeTab === 'code'
                    ? 'bg-surface-dark text-on-primary shadow-sm'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
                type="button"
              >
                <span className="material-symbols-outlined text-[15px]">code_blocks</span>
                Text / Code Sandbox
              </button>
            </div>

            {/* Voice Recording Mode on Mobile */}
            {activeTab === 'voice' && (
              <>
                {micPermissionError && (
                  <div className="p-3 bg-warning-pill-bg border border-warning-amber/30 text-text-primary rounded-2xl text-xs flex items-center gap-2">
                    <span className="material-symbols-outlined text-warning-amber text-[18px]">warning</span>
                    <span>{micPermissionError}</span>
                  </div>
                )}

                {/* Audio Visualizer Pod */}
                <div className="bg-surface-dark text-on-primary rounded-3xl p-5 shadow-lg flex flex-col space-y-4 relative overflow-hidden">
                  <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-hero-mint/10 blur-2xl pointer-events-none"></div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-hero-mint ${isRecording ? 'opacity-75' : 'opacity-0'}`}></span>
                        <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                          isRecording ? 'bg-hero-mint' : isPaused ? 'bg-warning-amber' : 'bg-hero-mint/60'
                        }`}></span>
                      </span>
                      <span className="text-[11px] uppercase tracking-wider text-hero-mint font-semibold">
                        {isRecording ? 'Live Input Stream' : isPaused ? 'Stream Paused' : 'Ready'}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-surface-light bg-primary-container px-3 py-1 rounded-full">
                      {formatTimer(timeRemaining)} <span className="text-text-secondary font-normal">/ 05:00</span>
                    </div>
                  </div>

                  {/* Animated Soundwave Canvas/Bars */}
                  <div className="h-16 w-full flex items-center justify-center gap-[4px] px-1 py-1">
                    {waveformHeights.map((h, i) => (
                      <span
                        key={i}
                        style={{ height: `${Math.max(6, h * 2.8)}px` }}
                        className={`w-1 rounded-full transition-all duration-150 ${
                          isRecording
                            ? i % 2 === 0 ? 'bg-hero-mint animate-pulse' : 'bg-hero-mint/70'
                            : isPaused
                            ? 'bg-warning-amber/50'
                            : 'bg-surface-container/30'
                        }`}
                      ></span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-text-tertiary pt-1 border-t border-surface-container/20">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px] text-hero-mint">graphic_eq</span>
                      44.1 kHz • Active
                    </span>
                    <span className="text-hero-mint">
                      {currentWpm > 0 ? `${currentWpm} WPM` : 'Natural cadence'}
                      {pauseCount > 0 ? ` · ${pauseCount} pauses` : ''}
                    </span>
                  </div>
                </div>

                {/* Live Transcription & Flagged Keywords Bento Card */}
                <div className="bg-surface-container-lowest rounded-3xl p-5 border border-border-subtle shadow-sm flex flex-col space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px] text-secondary">speech_to_text</span>
                      <h2 className="font-title-sm text-xs font-bold text-text-primary">Live Transcription &amp; Notes</h2>
                    </div>
                    <span className="text-[10px] bg-hero-mint/10 text-hero-mint px-2 py-0.5 rounded-full font-medium">
                      Editable
                    </span>
                  </div>

                  <textarea
                    rows={4}
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="Speak into microphone or type directly..."
                    className="p-3 rounded-2xl bg-surface-container-low text-xs leading-relaxed text-text-primary border border-border-subtle focus:outline-none focus:ring-2 focus:ring-secondary resize-none"
                  />

                  {/* Action Buttons Row */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => {
                        if (isRecording) {
                          pauseRecording();
                        } else if (isPaused) {
                          resumeRecording();
                        } else {
                          startRecording();
                        }
                      }}
                      className="h-11 px-3 rounded-full bg-surface-container-low text-text-primary text-xs font-semibold flex items-center justify-center gap-1 active:scale-95 transition-all"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        {isRecording ? 'pause_circle' : 'play_arrow'}
                      </span>
                      {isRecording ? 'Pause' : isPaused ? 'Resume' : 'Start Mic'}
                    </button>
                    <button
                      onClick={() => setShowModelAnswer(!showModelAnswer)}
                      className="h-11 px-3 rounded-full bg-surface-container-low text-text-primary text-xs font-semibold flex items-center justify-center gap-1 active:scale-95 transition-all"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[16px] text-secondary">visibility</span>
                      Model Answer
                    </button>
                  </div>

                  <button
                    onClick={handleEvaluateAnswer}
                    disabled={evaluating || !userAnswer.trim()}
                    className="w-full h-12 rounded-full bg-surface-dark text-on-primary text-xs font-bold flex items-center justify-center gap-2 shadow-md active:scale-98 transition-all hover:bg-primary-container disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[18px] text-hero-mint">
                      {evaluating ? 'refresh' : 'auto_awesome'}
                    </span>
                    {evaluating ? 'Analyzing Rubric...' : 'Submit for AI Scoring & Rubric'}
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              </>
            )}

            {/* Text / Code Sandbox Mode on Mobile */}
            {activeTab === 'code' && (
              <div className="bg-surface-container-lowest rounded-3xl p-5 border border-border-subtle shadow-sm flex flex-col space-y-3">
                {isTechnicalQuestion ? (
                  <>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[18px] text-secondary">terminal</span>
                        <h2 className="font-title-sm text-xs font-bold text-text-primary">Code &amp; Architecture Sandbox</h2>
                      </div>
                      <span className="text-[10px] text-text-secondary font-mono">{wordCount} words</span>
                    </div>

                    <div className="bg-surface-dark rounded-2xl p-3 font-mono text-xs text-on-primary border border-border-subtle">
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-surface-container/20 text-text-tertiary text-[11px]">
                        <span>solution.js</span>
                        <span>Tab indents</span>
                      </div>
                      <textarea
                        rows={8}
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        onKeyDown={handleCodeKeyDown}
                        placeholder="// Write technical solution or architecture notes here..."
                        className="w-full bg-transparent text-hero-mint font-mono text-xs focus:outline-none resize-none leading-relaxed"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[18px] text-secondary">psychology</span>
                        <h2 className="font-title-sm text-xs font-bold text-text-primary">STAR Method Response</h2>
                      </div>
                      <span className="text-[10px] text-text-secondary">{wordCount} words</span>
                    </div>

                    <textarea
                      rows={8}
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      placeholder="[Situation & Task]: Context and goals...&#10;&#10;[Action]: What you personally did and tradeoffs made...&#10;&#10;[Result]: Quantified outcome or impact..."
                      className="p-3 rounded-2xl bg-surface-container-low text-xs leading-relaxed text-text-primary border border-border-subtle focus:outline-none focus:ring-2 focus:ring-secondary resize-none"
                    />
                  </>
                )}

                {/* Mobile Code Mode Actions */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => setUserAnswer('')}
                    disabled={!userAnswer.trim()}
                    className="h-11 px-3 rounded-full bg-surface-container-low text-text-primary text-xs font-semibold flex items-center justify-center gap-1 active:scale-95 transition-all disabled:opacity-40"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px]">clear_all</span>
                    Clear Text
                  </button>
                  <button
                    onClick={() => setShowModelAnswer(!showModelAnswer)}
                    className="h-11 px-3 rounded-full bg-surface-container-low text-text-primary text-xs font-semibold flex items-center justify-center gap-1 active:scale-95 transition-all"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px] text-secondary">visibility</span>
                    Model Answer
                  </button>
                </div>

                <button
                  onClick={handleEvaluateAnswer}
                  disabled={evaluating || !userAnswer.trim()}
                  className="w-full h-12 rounded-full bg-surface-dark text-on-primary text-xs font-bold flex items-center justify-center gap-2 shadow-md active:scale-98 transition-all hover:bg-primary-container disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[18px] text-hero-mint">
                    {evaluating ? 'refresh' : 'auto_awesome'}
                  </span>
                  {evaluating ? 'Analyzing Rubric...' : 'Submit for AI Scoring & Rubric'}
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            )}

            {/* Model Answer Drawer on Mobile */}
            {showModelAnswer && (
              <div className="bg-surface-container-lowest rounded-3xl p-5 border border-border-subtle shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-text-primary">{selectedDeck.company} Calibrated Answer</span>
                  <span className="text-[10px] text-text-secondary">3-4 min</span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  “{currentQ.sampleAnswer}”
                </p>
              </div>
            )}
          </section>

          {/* Real-time AI Rubric Diagnostic Card */}
          {evaluationResult ? (
            <section className="bg-surface-container-lowest rounded-3xl p-5 border border-border-subtle shadow-sm flex flex-col space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-[18px] text-on-secondary-fixed">analytics</span>
                  </div>
                  <div>
                    <h2 className="font-title-sm text-xs font-bold text-text-primary">Live Evaluation Rubric</h2>
                    <p className="text-[10px] text-text-secondary">Benchmark: {selectedDeck.company} Assessor</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-pill-bg text-success-green text-[11px] font-bold">
                  <span className="material-symbols-outlined text-[12px]">done_all</span> Calibrated
                </span>
              </div>

              {/* Circular Score Indicator Hero Pod */}
              <div className="p-4 rounded-2xl bg-surface-container-low flex items-center gap-4">
                <div className="relative w-16 h-16 flex-shrink-0 flex items-center justify-center">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-surface-container-high"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                    ></path>
                    <path
                      className="text-secondary"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeDasharray={`${currentScore}, 100`}
                      strokeLinecap="round"
                      strokeWidth="3.5"
                    ></path>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-metric-display text-base font-bold text-text-primary leading-none">
                      {currentScore}
                    </span>
                    <span className="text-[9px] text-text-secondary leading-none mt-0.5">/100</span>
                  </div>
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-title-sm text-xs font-bold text-text-primary">
                      {evaluationResult.tier}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-success-green"></span>
                  </div>
                  <p className="text-[11px] text-text-secondary mt-0.5 leading-snug">
                    {evaluationResult.subText}
                  </p>
                </div>
              </div>

              {/* 5-Factor Progress Bar Metrics */}
              <div className="space-y-2.5 pt-1">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-text-primary">Technical Depth</span>
                    <span className="font-bold text-text-primary">{evaluationResult.scores.techDepth}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className="h-full bg-surface-dark rounded-full"
                      style={{ width: `${evaluationResult.scores.techDepth}%` }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-text-primary">JD Scope Alignment</span>
                    <span className="font-bold text-text-primary">{evaluationResult.scores.relevance}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className="h-full bg-surface-dark rounded-full"
                      style={{ width: `${evaluationResult.scores.relevance}%` }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-text-primary">STAR Rigor</span>
                    <span className="font-bold text-text-primary">{evaluationResult.scores.starRigor}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className="h-full bg-secondary rounded-full"
                      style={{ width: `${evaluationResult.scores.starRigor}%` }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-text-primary">Tradeoff Analysis</span>
                    <span className="font-bold text-text-primary">{evaluationResult.scores.tradeoffs}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className="h-full bg-secondary rounded-full"
                      style={{ width: `${evaluationResult.scores.tradeoffs}%` }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-text-primary">Pacing</span>
                    <span className={`font-bold ${evaluationResult.scores.pacing === null ? 'text-text-tertiary bg-surface-container px-1.5 py-0.5 rounded text-[10px]' : 'text-text-primary'}`}>
                      {evaluationResult.scores.pacing === null ? 'N/A' : `${evaluationResult.scores.pacing}%`}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className={`h-full rounded-full ${evaluationResult.scores.pacing === null ? 'bg-transparent' : 'bg-on-tertiary-container'}`}
                      style={{ width: `${evaluationResult.scores.pacing ?? 0}%` }}
                    ></div>
                  </div>
                  {evaluationResult.scores.pacing === null && (
                    <span className="text-[10px] text-text-tertiary italic">
                      Evaluated exclusively in Voice Mode.
                    </span>
                  )}
                </div>
              </div>

              {/* Strengths & Gaps Pods */}
              <div className="space-y-2.5 pt-2">
                <div className="p-3 rounded-2xl bg-success-pill-bg text-on-surface space-y-1.5">
                  <div className="flex items-center gap-1 text-success-green text-xs font-bold">
                    <span className="material-symbols-outlined text-[15px]">check_circle</span>
                    Strengths Identified
                  </div>
                  <ul className="space-y-1 text-[11px] text-text-primary pl-1">
                    {evaluationResult.strengths.map((str, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-success-green font-bold">•</span>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded-2xl bg-warning-pill-bg text-on-surface space-y-1.5">
                  <div className="flex items-center gap-1 text-warning-amber text-xs font-bold">
                    <span className="material-symbols-outlined text-[15px]">warning</span>
                    Key Calibration Gap
                  </div>
                  <p className="text-[11px] text-text-primary leading-relaxed">
                    {evaluationResult.calibrationGap}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-hero-mint/20 via-surface-container-low to-tertiary-fixed/30 space-y-1.5 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-text-primary flex items-center gap-1">
                      <span className="text-secondary font-bold">✦</span> Recommended Phrasing
                    </span>
                    <span className="material-symbols-outlined text-[15px] text-text-secondary">content_copy</span>
                  </div>
                  <p className="text-[11px] text-text-primary italic leading-normal">
                    {evaluationResult.suggestedL5Snippet}
                  </p>
                </div>
              </div>
            </section>
          ) : (
            <section className="bg-surface-container-lowest rounded-3xl p-6 border border-border-subtle shadow-sm flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-surface-container flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined text-[24px]">analytics</span>
              </div>
              <div className="flex flex-col space-y-1">
                <h2 className="font-title-sm text-sm font-bold text-text-primary">Evaluation Rubric Ready</h2>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Benchmark: {selectedDeck.company} Assessor
                </p>
                <p className="text-[11px] text-text-tertiary leading-relaxed pt-1">
                  Speak or type your answer above and tap &ldquo;Submit for AI Scoring&rdquo; to view your real-time rubric scores and feedback.
                </p>
              </div>
            </section>
          )}

          {/* Recommended Practice Decks Carousel */}
          <section className="flex flex-col space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px] text-secondary">collections_bookmark</span>
                <h2 className="text-sm font-bold text-text-primary">Targeted Practice Decks</h2>
              </div>
              <span className="text-[11px] font-semibold text-secondary">Active ({practiceDecks.length})</span>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-none">
              {practiceDecks.map((deck) => (
                <div
                  key={deck.id}
                  onClick={() => handleSelectDeck(deck)}
                  className="min-w-[220px] max-w-[220px] bg-surface-container-lowest p-4 rounded-3xl border border-border-subtle shadow-sm flex flex-col justify-between space-y-2 flex-shrink-0 cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="w-8 h-8 rounded-xl bg-surface-container flex items-center justify-center">
                      <span className="material-symbols-outlined text-[18px] text-text-primary">{deck.icon}</span>
                    </div>
                    <h3 className="text-xs font-bold text-text-primary leading-tight">{deck.title}</h3>
                    <p className="text-[10px] text-text-secondary line-clamp-2">{deck.desc}</p>
                  </div>
                  <div className="pt-2 flex items-center justify-between">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-success-pill-bg text-success-green text-[9px] font-bold">
                      {deck.metric}
                    </span>
                    <button
                      className="w-7 h-7 rounded-full bg-surface-dark text-on-primary flex items-center justify-center active:scale-95"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[14px]">play_arrow</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Mode Switching Safeguard Confirmation Modal */}
      <AnimatePresence>
        {showSwitchModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-surface-container-lowest max-w-md w-full rounded-3xl p-6 border border-border-subtle shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-warning-pill-bg text-warning-amber flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-[24px]">swap_horiz</span>
                </div>
                <div>
                  <h3 className="font-title-sm text-sm font-bold text-text-primary">
                    Switch to {pendingTab === 'code' ? 'Text / Code Sandbox' : 'Voice Recording Mode'}?
                  </h3>
                  <p className="text-xs text-text-secondary mt-0.5">
                    You have {wordCount} words drafted in your current response.
                  </p>
                </div>
              </div>

              <p className="text-xs text-text-secondary leading-relaxed bg-surface-container-low p-3.5 rounded-2xl border border-border-subtle">
                Switching modes mid-answer will discard your current draft and reset the input console so you can begin fresh in {pendingTab === 'code' ? 'the Text / Code Sandbox' : 'Voice Recording Mode'}.
              </p>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={cancelTabSwitch}
                  className="px-4 py-2 rounded-full border border-border-subtle text-text-primary text-xs font-semibold hover:bg-surface-container transition-colors"
                  type="button"
                >
                  Keep Editing Draft
                </button>
                <button
                  onClick={confirmTabSwitch}
                  className="px-5 py-2 rounded-full bg-error text-on-error text-xs font-bold hover:bg-error/90 transition-all shadow-sm"
                  type="button"
                >
                  Discard &amp; Switch
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}

export default Interview;
