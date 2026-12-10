import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  Sparkles,
  Zap,
  CheckCircle2,
  FileText,
  Network,
  Mic,
  CreditCard,
  ChevronDown,
  UploadCloud,
  Send,
  ArrowRight,
  MessageSquare,
  ShieldCheck,
  Terminal,
  Code2,
  X,
  BookOpen,
  Keyboard,
  Check,
  LifeBuoy
} from 'lucide-react';

export function HelpSupport() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState(null);
  const searchInputRef = useRef(null);

  // FAQ Accordion State (Item 0 open by default like Stitch design)
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  // Support Ticket Form State
  const [category, setCategory] = useState('ats');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('normal');
  const [attachedFile, setAttachedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicketId, setSubmittedTicketId] = useState(null);
  const fileInputRef = useRef(null);

  // Modals state
  const [showAiModal, setShowAiModal] = useState(false);
  const [showHotkeysModal, setShowHotkeysModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);

  // AI Concierge Chat State
  const [chatMessages, setChatMessages] = useState([
    {
      sender: 'ai',
      text: 'Hello! I am your CareerCopilot AI Concierge. How can I assist you with your resumes, ATS scoring, or system questions today?',
      time: 'Just now'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [aiTyping, setAiTyping] = useState(false);
  const chatBottomRef = useRef(null);

  // FAQ Data matching Stitch design specifications
  const faqs = [
    {
      id: 'ats-score-change',
      category: 'ats',
      tags: ['ATS Parsing Engine', 'Resume Versioning'],
      question: 'Why did my ATS score change after re-uploading a new resume format?',
      answerSummary:
        "CareerCopilot’s v4.8 Parser processes document Abstract Syntax Trees (ASTs). When switching from single-column markdown or docx to complex multi-column PDFs, spatial parsing tokens and reading-order markers can fragment keyword density.",
      checklist: [
        'Avoid rasterized text or nested tables; export directly using vector UTF-8 typography.',
        'Retain standardized heading hierarchies (e.g., Experience, Skills, Education).',
        'Verify your target role has not received updated semantic weights within the industry graph.'
      ]
    },
    {
      id: 'privacy-data-sharing',
      category: 'security',
      tags: ['GDPR & PII Data Deletion'],
      question: 'Does CareerCopilot share my resume data with recruiters or third parties?',
      answerSummary:
        'Strictly no. Your personal identifiable information (PII) is encrypted at rest using AES-256 and air-gapped from all commercial talent pools. CareerCopilot never sells resume payloads, applicant history, or interview telemetry to third-party recruiters, job boards, or AI foundation-model training datasets. You retain total sovereign control, including one-click permanent GDPR deletion.'
    },
    {
      id: 'mic-echo-interview',
      category: 'interview',
      tags: ['Mock Interview Audio Fix'],
      question: 'How do I fix microphone echo during the Mock Interview session?',
      answerSummary:
        'Microphone feedback or acoustic echo typically stems from browser-level WebRTC echo cancellation conflicts or desktop speaker bleed.',
      steps: [
        'Use wired headphones or low-latency Bluetooth monitors instead of laptop speakers.',
        'In browser settings, confirm Automatic Gain Control & Noise Suppression are enabled.',
        'Check that your audio sampling frequency is locked at 48kHz in OS audio preferences.'
      ]
    },
    {
      id: 'export-data-cancel',
      category: 'billing',
      tags: ['Subscription & Quotas'],
      question: 'Can I export my candidate history if I cancel my Pro subscription?',
      answerSummary:
        'Yes. Under Settings > Data Export, you can generate a complete ZIP archive containing your JSON application pipelines, generated cover letters, formatted resume revisions (PDF/DOCX), and interview audio transcripts. This capability remains fully unlocked even if your subscription transitions to the free tier.'
    }
  ];

  // Quick Tags from Stitch Design
  const quickTags = [
    'ATS Parsing Engine',
    'Subscription & Quotas',
    'Mock Interview Audio Fix',
    'GDPR & PII Data Deletion',
    'Resume Versioning'
  ];

  // Knowledge Base Topics Cards
  const kbTopics = [
    {
      title: 'Resume Diagnostics & ATS',
      desc: 'Learn how Optima Rank and XYZ formula analysis works, file requirements, and format compatibility.',
      count: '6 articles',
      icon: FileText,
      tag: 'ATS Parsing Engine'
    },
    {
      title: 'Job Matching & Pipeline',
      desc: 'Connecting LinkedIn/Greenhouse job descriptions, analyzing skill gaps, and tracking applications.',
      count: '8 articles',
      icon: Network,
      tag: 'ATS Parsing Engine'
    },
    {
      title: 'AI Interview Simulator',
      desc: 'Microphone permissions, audio latency troubleshooting, custom rubrics, and STAR evaluation methodology.',
      count: '5 articles',
      icon: Mic,
      tag: 'Mock Interview Audio Fix'
    },
    {
      title: 'Billing, Pro Plans & Invoices',
      desc: 'Managing subscriptions, GST/VAT receipts, student discounts, and cancellation procedures.',
      count: '7 articles',
      icon: CreditCard,
      tag: 'Subscription & Quotas'
    }
  ];

  // Global Keyboard Shortcuts (⌘K for search, ? for hotkeys)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === '?' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
        e.preventDefault();
        setShowHotkeysModal((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filter FAQs based on search & active tag
  const filteredFaqs = faqs.filter((faq) => {
    const matchesTag = !activeTag || faq.tags.includes(activeTag);
    const matchesSearch =
      !searchQuery.trim() ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answerSummary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTag && matchesSearch;
  });

  // Handle Quick Tag Selection
  const handleTagClick = (tag) => {
    if (activeTag === tag) {
      setActiveTag(null);
    } else {
      setActiveTag(tag);
      setSearchQuery('');
    }
  };

  // Scroll to Support Ticket Form
  const scrollToTicketForm = () => {
    const element = document.getElementById('ticket-form');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // File Upload Handlers
  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      setAttachedFile(e.target.files[0]);
    }
  };

  // Ticket Form Submit
  const handleTicketSubmit = (e) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const generatedId = `COPILOT-${Math.floor(1000 + Math.random() * 9000)}`;
      setSubmittedTicketId(generatedId);
      setIsSubmitting(false);
    }, 900);
  };

  // AI Concierge Chat Submit
  const handleSendChatMessage = (e) => {
    e?.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput.trim();
    setChatMessages((prev) => [
      ...prev,
      { sender: 'user', text: userText, time: 'Just now' }
    ]);
    setChatInput('');
    setAiTyping(true);

    setTimeout(() => {
      let reply = "I've analyzed your question against our CareerCopilot knowledge base. ";
      const lower = userText.toLowerCase();

      if (lower.includes('ats') || lower.includes('score') || lower.includes('resume')) {
        reply +=
          "For maximum ATS scores, ensure you export vector UTF-8 PDFs with single-column layout and standard headings (Experience, Skills, Education). Our parser uses AST keyword density mapping against the target job description.";
      } else if (lower.includes('audio') || lower.includes('interview') || lower.includes('mic')) {
        reply +=
          "For audio echo during mock interviews, verify browser WebRTC permissions, wear wired headphones, and confirm your audio sampling rate is set to 48kHz in OS settings.";
      } else if (lower.includes('billing') || lower.includes('plan') || lower.includes('pro')) {
        reply +=
          "Pro memberships provide unlimited ATS scans, AI cover letters, STAR interview rubrics, and guaranteed < 2hr engineer support escalations.";
      } else {
        reply +=
          "Our engineering team is actively monitoring live sessions. If this relates to a specific parser exception or account issue, you can also submit a direct engineer ticket below for 2-hour priority resolution.";
      }

      setChatMessages((prev) => [
        ...prev,
        { sender: 'ai', text: reply, time: 'Just now' }
      ]);
      setAiTyping(false);
    }, 750);
  };

  useEffect(() => {
    if (showAiModal && chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, showAiModal]);

  return (
    <AppLayout>
      <div className="w-full max-w-[1440px] mx-auto py-2 sm:py-4 flex flex-col gap-6 sm:gap-8 animate-fadeIn">

        {/* ── 1. HEADER & SLA SUB-BAR ── */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-1.5 max-w-2xl">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="w-2 h-2 rounded-full bg-hero-mint animate-pulse" />
                <span className="font-label-pill text-label-pill uppercase tracking-wider text-text-secondary">
                  24/7 Precision Engineering Support
                </span>
              </div>
              <h1 className="font-headline-hero-mobile sm:font-headline-hero text-headline-hero-mobile sm:text-headline-hero text-text-primary tracking-tight font-bold">
                Help &amp; Support Center
              </h1>
              <p className="font-body-base text-body-base text-text-secondary leading-relaxed">
                Search documentation, find answers about ATS scoring, troubleshoot resume ingestion, or speak directly with our engineering support team.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
              <div className="flex items-center gap-2 bg-surface-light px-3.5 py-1.5 rounded-full border border-border-subtle shadow-sm">
                <span className="inline-block w-2 h-2 rounded-full bg-success-green animate-pulse" />
                <span className="font-caption text-caption text-text-primary">
                  Global Response Time: <strong>~8 mins</strong>
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-success-pill-bg text-success-green border border-success-green/20 font-label-pill text-label-pill">
                <span className="w-1.5 h-1.5 rounded-full bg-success-green" />
                <span>Engineers Online</span>
              </div>
            </div>
          </div>

          {/* ── 2. SEARCH & QUICK FILTER TAGS ── */}
          <div className="bg-surface-light rounded-2xl p-4 sm:p-6 border border-border-subtle shadow-sm flex flex-col gap-4">
            <div className="relative flex items-center w-full bg-surface-container-low rounded-xl px-4 py-3 sm:py-3.5 focus-within:bg-surface-container transition-all border border-transparent focus-within:border-border-subtle">
              <Search className="w-5 h-5 text-text-secondary mr-3 flex-shrink-0" />
              <input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for articles, ATS scoring guides, privacy policies, or API issues..."
                className="w-full bg-transparent border-0 outline-none text-text-primary font-body-base placeholder:text-text-tertiary focus:ring-0 text-sm"
                type="text"
              />
              <div className="flex items-center gap-2 flex-shrink-0">
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-text-tertiary hover:text-text-primary p-1 rounded-md transition-colors"
                    title="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <kbd className="font-caption text-caption text-text-tertiary px-2 py-0.5 rounded bg-surface-container-high hidden sm:inline-block font-mono border border-border-subtle">
                  ⌘K
                </kbd>
              </div>
            </div>

            {/* Quick Filter Tags (Scrollable on Mobile) */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 -mx-1 px-1">
              <span className="font-caption text-caption text-text-tertiary whitespace-nowrap hidden sm:inline">
                Quick Tags:
              </span>
              {quickTags.map((tag) => {
                const isSelected = activeTag === tag;
                return (
                  <button
                    key={tag}
                    onClick={() => handleTagClick(tag)}
                    className={`shrink-0 px-3.5 py-1.5 rounded-full font-label-pill text-label-pill transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-surface-dark text-on-primary shadow-sm font-bold'
                        : 'bg-surface-container-low hover:bg-surface-container text-text-secondary hover:text-text-primary border border-border-subtle'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
              {activeTag && (
                <button
                  onClick={() => setActiveTag(null)}
                  className="shrink-0 text-[11px] text-text-tertiary hover:text-error underline ml-1"
                >
                  Reset Filter
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ── 3. CORE TRIAGE BENTO CARDS (3 CARDS) ── */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {/* Card 1: AI Support Concierge (Signature Mint -> Periwinkle Gradient) */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#7CF0D6] via-[#73F9DB] to-[#6C6CF5] p-6 shadow-sm flex flex-col justify-between min-h-[260px] text-text-primary group">
            <div className="relative z-10 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 bg-surface-dark/15 backdrop-blur-md px-3 py-1 rounded-full text-surface-dark font-label-pill text-label-pill font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-surface-dark" /> AI Co-pilot Support
                </span>
                <span className="font-caption text-caption text-surface-dark/90 font-semibold px-2 py-0.5 rounded-full bg-white/40 backdrop-blur-sm">
                  &lt; 15s latency
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-surface-dark font-bold leading-tight">
                Live AI Support Concierge
              </h3>
              <p className="font-body-base text-body-base text-surface-dark/85 leading-snug">
                Ask CareerCopilot Assistant about your resume, prompt scoring, or account issues in real-time.
              </p>
            </div>
            <div className="relative z-10 pt-4">
              <button
                onClick={() => setShowAiModal(true)}
                className="w-full bg-surface-dark hover:bg-surface-dark/90 text-white font-body-medium text-body-medium py-3 px-4 rounded-full shadow-md transition-all flex items-center justify-center gap-2 group/btn cursor-pointer active:scale-[0.99]"
              >
                <span className="text-hero-mint">✦</span>
                <span>Chat with AI Concierge</span>
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </div>
            <div className="absolute -right-8 -bottom-8 w-44 h-44 rounded-full bg-white/20 blur-2xl pointer-events-none" />
          </div>

          {/* Card 2: Direct Engineer Ticket (High contrast dark navy #14151A) */}
          <div className="rounded-2xl bg-surface-dark text-white p-6 shadow-sm flex flex-col justify-between min-h-[260px] border border-white/5">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full text-hero-mint font-label-pill text-label-pill font-semibold">
                  <span className="w-2 h-2 rounded-full bg-hero-mint animate-pulse" /> Tier-1 Escalation
                </span>
                <span className="font-caption text-caption text-text-tertiary">Pro Priority</span>
              </div>
              <h3 className="font-headline-md text-headline-md text-white font-bold leading-tight">
                Direct Engineer Ticket
              </h3>
              <p className="font-body-base text-body-base text-text-secondary leading-snug">
                Submit deep telemetry logs, AST parser exceptions, or algorithmic discrepancies directly to core engineers.
              </p>
              <div className="bg-white/5 rounded-xl p-3 flex items-center gap-3 border border-white/10">
                <Zap className="w-5 h-5 text-hero-mint flex-shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="font-caption text-caption text-white font-semibold">
                    SLA: Guaranteed under 2 hours
                  </span>
                  <span className="font-caption text-[11px] text-text-tertiary truncate">
                    Priority queue elevation for all members
                  </span>
                </div>
              </div>
            </div>
            <div className="pt-4">
              <button
                onClick={scrollToTicketForm}
                className="w-full bg-transparent hover:bg-white/10 border border-white/20 text-white font-body-medium text-body-medium py-3 px-4 rounded-full shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
              >
                <LifeBuoy className="w-4 h-4 text-hero-mint" />
                <span>Open New Ticket</span>
              </button>
            </div>
          </div>

          {/* Card 3: System Status & Telemetry (Clean White Card) */}
          <div className="rounded-2xl bg-surface-light p-6 shadow-sm flex flex-col justify-between min-h-[260px] border border-border-subtle">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 bg-success-pill-bg text-success-green px-3 py-1 rounded-full font-label-pill text-label-pill font-bold">
                  <span className="w-2 h-2 rounded-full bg-success-green animate-pulse" /> 99.98% Operational
                </span>
                <span className="font-caption text-caption text-text-secondary">Telemetry</span>
              </div>
              <h3 className="font-headline-md text-headline-md text-text-primary font-bold leading-tight">
                System Status &amp; Telemetry
              </h3>
              <div className="flex flex-col gap-2 pt-1">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-success-green" />
                    <span className="font-caption text-caption text-text-primary font-medium">
                      ATS Diagnostic Engine v4.8
                    </span>
                  </div>
                  <span className="font-caption text-caption text-success-green font-bold">Operational</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-success-green" />
                    <span className="font-caption text-caption text-text-primary font-medium">
                      Neural Audio Synthesizer
                    </span>
                  </div>
                  <span className="font-caption text-caption text-success-green font-bold">Operational</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-success-green" />
                    <span className="font-caption text-caption text-text-primary font-medium">
                      Webhook &amp; OAuth Pipes
                    </span>
                  </div>
                  <span className="font-caption text-caption text-success-green font-bold">Operational</span>
                </div>
              </div>
            </div>
            <div className="pt-4">
              <button
                onClick={() => setShowStatusModal(true)}
                className="inline-flex items-center gap-1.5 text-text-primary hover:text-secondary font-body-medium text-body-medium transition-colors cursor-pointer group"
              >
                <span>View Live Status Page</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </section>

        {/* ── 4. KNOWLEDGE BASE TOPICS (2X2 ON MOBILE, 4X1 ON DESKTOP) ── */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline-lg text-headline-lg text-text-primary tracking-tight font-bold">
                Knowledge Base Topics
              </h2>
              <p className="font-body-base text-body-base text-text-secondary text-sm">
                Curated technical resources and step-by-step documentation
              </p>
            </div>
            <span className="font-caption text-caption text-text-tertiary hidden sm:inline">
              26 Articles Published
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {kbTopics.map((topic, i) => {
              const Icon = topic.icon;
              return (
                <div
                  key={i}
                  onClick={() => {
                    handleTagClick(topic.tag);
                    const faqEl = document.getElementById('faq-accordion');
                    if (faqEl) faqEl.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="group rounded-2xl bg-surface-light p-4 sm:p-6 border border-border-subtle shadow-sm hover:shadow-md hover:border-hero-mint/50 transition-all flex flex-col justify-between cursor-pointer"
                >
                  <div className="flex flex-col gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-surface-container-low flex items-center justify-center text-text-primary group-hover:bg-surface-dark group-hover:text-hero-mint transition-colors">
                      <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div>
                      <h3 className="font-title-sm text-title-sm text-text-primary group-hover:text-primary transition-colors text-sm sm:text-base font-bold leading-snug">
                        {topic.title}
                      </h3>
                      <p className="font-body-base text-body-base text-text-secondary line-clamp-2 sm:line-clamp-3 text-xs sm:text-sm mt-1">
                        {topic.desc}
                      </p>
                    </div>
                  </div>
                  <div className="pt-3 sm:pt-4 flex items-center justify-between border-t border-border-subtle/50 mt-2">
                    <span className="font-caption text-caption text-text-tertiary">
                      {topic.count}
                    </span>
                    <ArrowRight className="w-4 h-4 text-text-tertiary group-hover:text-text-primary group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 5. FAQS & CONTACT DESK SPLIT SECTION ── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* FAQ Column (Left 7 Cols) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div>
              <h2 className="font-headline-lg text-headline-lg text-text-primary tracking-tight font-bold">
                Frequently Asked Questions
              </h2>
              <p className="font-body-base text-body-base text-text-secondary text-sm">
                Answers to common inquiries regarding algorithms, safety, and audio diagnostics.
              </p>
            </div>

            <div className="flex flex-col gap-3" id="faq-accordion">
              {filteredFaqs.length === 0 ? (
                <div className="bg-surface-light rounded-2xl p-8 text-center border border-border-subtle">
                  <p className="font-title-sm text-text-primary font-semibold">No questions matched your query.</p>
                  <p className="font-body-base text-text-secondary text-sm mt-1">
                    Try another keyword or chat with our AI Concierge.
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setActiveTag(null);
                    }}
                    className="mt-4 px-4 py-2 rounded-full bg-surface-container text-xs font-semibold text-text-primary hover:bg-surface-container-high transition-colors"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                filteredFaqs.map((faq, index) => {
                  const isOpen = openFaqIndex === index;
                  return (
                    <div
                      key={faq.id}
                      className="faq-accordion-item rounded-2xl bg-surface-light border border-border-subtle shadow-sm overflow-hidden transition-all"
                    >
                      <button
                        onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                        className="w-full px-5 sm:px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-surface-container-low/50 transition-colors"
                        aria-expanded={isOpen}
                      >
                        <span className="font-title-sm text-title-sm text-text-primary text-sm sm:text-base font-semibold">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-5 h-5 text-text-secondary flex-shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-primary' : ''
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-0 border-t border-border-subtle/40 mt-1 animate-fadeIn">
                          <p className="font-body-base text-body-base text-text-secondary leading-relaxed text-sm pt-3">
                            {faq.answerSummary}
                          </p>

                          {faq.checklist && (
                            <ul className="mt-3 space-y-2 text-text-secondary font-body-base text-xs sm:text-sm">
                              {faq.checklist.map((item, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <CheckCircle2 className="w-4 h-4 text-success-green flex-shrink-0 mt-0.5" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {faq.steps && (
                            <div className="mt-3 p-3.5 bg-surface-container-low rounded-xl flex flex-col gap-2">
                              <p className="font-caption text-caption text-text-primary font-bold">
                                Recommended Troubleshooting:
                              </p>
                              <ol className="list-decimal list-inside space-y-1 font-body-base text-text-secondary text-xs sm:text-sm">
                                {faq.steps.map((step, sIdx) => (
                                  <li key={sIdx}>{step}</li>
                                ))}
                              </ol>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* API Documentation Banner */}
            <div className="rounded-2xl bg-surface-container-low p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-2 border border-border-subtle">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-surface-light flex items-center justify-center text-text-primary shadow-sm flex-shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-title-sm text-title-sm text-text-primary font-bold text-sm sm:text-base">
                    Looking for API documentation?
                  </p>
                  <p className="font-caption text-caption text-text-secondary">
                    Read developer references for Webhooks, JSON payloads, and ATS syncing.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowHotkeysModal(true)}
                className="px-4 py-2 rounded-full bg-surface-light hover:bg-surface-container text-text-primary font-body-medium text-body-medium shadow-sm transition-all shrink-0 text-xs sm:text-sm cursor-pointer border border-border-subtle"
              >
                Open API Docs
              </button>
            </div>
          </div>

          {/* Support Ticket Desk Form Column (Right 5 Cols) */}
          <div
            className="anim-card lg:col-span-5 rounded-2xl bg-surface-light p-6 sm:p-8 shadow-sm flex flex-col gap-6 border border-border-subtle scroll-mt-24"
            id="ticket-form"
          >
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-label-pill text-label-pill uppercase text-text-secondary tracking-wider">
                  Engineering Helpdesk
                </span>
                <span className="flex items-center gap-1.5 text-success-green font-label-pill text-label-pill font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-success-green animate-pulse" /> Agents Online
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-text-primary font-bold">
                Contact Support Desk
              </h3>
              <p className="font-body-base text-body-base text-text-secondary text-xs sm:text-sm">
                Send a message and our technical team will inspect your session logs.
              </p>
            </div>

            {submittedTicketId ? (
              <div className="p-6 rounded-2xl bg-success-pill-bg border border-success-green/20 flex flex-col items-center text-center gap-3 animate-fadeIn">
                <div className="w-12 h-12 rounded-full bg-success-green text-white flex items-center justify-center">
                  <Check className="w-6 h-6 stroke-[3]" />
                </div>
                <h4 className="font-headline-md text-base sm:text-lg font-bold text-text-primary">
                  Support Ticket Dispatched
                </h4>
                <p className="font-body-base text-xs sm:text-sm text-text-secondary">
                  Your ticket <strong className="text-text-primary font-mono">{submittedTicketId}</strong> has been assigned to an on-call engineer.
                </p>
                <div className="p-3 bg-white rounded-xl border border-success-green/20 w-full text-left text-xs space-y-1">
                  <div className="flex justify-between text-text-secondary">
                    <span>Priority:</span>
                    <span className="font-bold text-text-primary capitalize">{priority}</span>
                  </div>
                  <div className="flex justify-between text-text-secondary">
                    <span>Target Response:</span>
                    <span className="font-bold text-success-green">Under 2 hours</span>
                  </div>
                  <div className="flex justify-between text-text-secondary">
                    <span>Account:</span>
                    <span className="font-mono text-text-primary">{user?.email || 'user@careercopilot.com'}</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSubmittedTicketId(null);
                    setSubject('');
                    setDescription('');
                    setAttachedFile(null);
                  }}
                  className="mt-2 text-xs font-semibold text-text-primary hover:underline"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleTicketSubmit} className="flex flex-col gap-4">
                {/* Issue Category */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-body-medium text-body-medium text-text-primary text-xs font-semibold">
                    Issue Category
                  </label>
                  <div className="relative">
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-surface-container-low text-text-primary rounded-xl px-4 py-3 appearance-none outline-none focus:bg-surface-container text-body-base font-body-base transition-colors border border-border-subtle cursor-pointer text-sm"
                    >
                      <option value="ats">ATS Parsing Issue</option>
                      <option value="billing">Billing &amp; Refunds</option>
                      <option value="interview">Interview Audio Bug</option>
                      <option value="feature">Feature Request</option>
                      <option value="security">Account Security</option>
                    </select>
                    <ChevronDown className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none" />
                  </div>
                </div>

                {/* Subject Line */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-body-medium text-body-medium text-text-primary text-xs font-semibold">
                    Subject Line
                  </label>
                  <input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                    placeholder="e.g. Failed parsing for PDF version 2.1"
                    className="w-full bg-surface-container-low text-text-primary placeholder:text-text-tertiary rounded-xl px-4 py-3 outline-none focus:bg-surface-container text-body-base font-body-base transition-colors border border-border-subtle text-sm"
                    type="text"
                  />
                </div>

                {/* Detailed Description */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-body-medium text-body-medium text-text-primary text-xs font-semibold">
                    Detailed Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    rows={4}
                    placeholder="Describe the steps to reproduce, targeted job URLs, or error payloads..."
                    className="w-full bg-surface-container-low text-text-primary placeholder:text-text-tertiary rounded-xl px-4 py-3 outline-none focus:bg-surface-container text-body-base font-body-base resize-none transition-colors border border-border-subtle text-sm"
                  />
                </div>

                {/* Diagnostic Attachment Dropzone */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-body-medium text-body-medium text-text-primary text-xs font-semibold">
                    Diagnostic Attachment
                  </label>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    className="hidden"
                    accept=".pdf,.png,.jpg,.jpeg,.json,.docx"
                  />
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-xl border-2 border-dashed border-surface-container-high hover:border-hero-mint bg-surface-container-low/50 hover:bg-surface-container-low p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1"
                  >
                    <UploadCloud className="w-6 h-6 text-text-secondary" />
                    <p className="font-caption text-caption text-text-primary font-semibold">
                      {attachedFile ? attachedFile.name : 'Attach screenshot or resume log'}
                    </p>
                    <p className="font-caption text-[11px] text-text-tertiary">
                      PDF, PNG, JPG, or JSON (max 10MB)
                    </p>
                    {attachedFile && (
                      <span className="text-[11px] text-success-green font-semibold">
                        ✓ Attached ({(attachedFile.size / 1024).toFixed(1)} KB)
                      </span>
                    )}
                  </div>
                </div>

                {/* Priority Selector Radio Buttons */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-body-medium text-body-medium text-text-primary text-xs font-semibold">
                    Ticket Priority
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="cursor-pointer">
                      <input
                        type="radio"
                        name="priority"
                        value="normal"
                        checked={priority === 'normal'}
                        onChange={() => setPriority('normal')}
                        className="sr-only"
                      />
                      <div
                        className={`p-3 rounded-xl text-center text-xs font-semibold transition-all border ${
                          priority === 'normal'
                            ? 'bg-surface-dark text-white border-surface-dark shadow-sm'
                            : 'bg-surface-container-low text-text-secondary border-border-subtle hover:bg-surface-container'
                        }`}
                      >
                        Normal
                      </div>
                    </label>

                    <label className="cursor-pointer">
                      <input
                        type="radio"
                        name="priority"
                        value="urgent"
                        checked={priority === 'urgent'}
                        onChange={() => setPriority('urgent')}
                        className="sr-only"
                      />
                      <div
                        className={`p-3 rounded-xl text-center text-xs font-semibold transition-all border flex items-center justify-center gap-1.5 ${
                          priority === 'urgent'
                            ? 'bg-surface-dark text-white border-surface-dark shadow-sm'
                            : 'bg-surface-container-low text-text-secondary border-border-subtle hover:bg-surface-container'
                        }`}
                      >
                        <Zap className="w-3.5 h-3.5 text-hero-mint" />
                        <span>Urgent (Pro)</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-2 bg-surface-dark hover:bg-surface-dark/90 text-white font-body-medium text-body-medium py-3.5 px-6 rounded-full shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 active:scale-[0.99]"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-hero-mint border-t-transparent rounded-full animate-spin" />
                      <span>Encrypting &amp; Dispatching...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Support Ticket</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </section>

        {/* ── 6. ECOSYSTEM RESOURCES & COMMUNITY FOOTER ── */}
        <section className="rounded-2xl bg-surface-light p-5 sm:p-6 border border-border-subtle shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Terminal className="w-5 h-5 text-text-secondary flex-shrink-0" />
            <div className="flex flex-col">
              <span className="font-body-medium text-body-medium text-text-primary text-sm font-semibold">
                Need extended ecosystem resources?
              </span>
              <span className="font-caption text-caption text-text-secondary">
                Explore source schemas, compliance frameworks, or our interactive developer community.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap self-stretch md:self-auto justify-start md:justify-end">
            <a
              href="https://discord.com"
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-1.5 rounded-full bg-surface-container-low hover:bg-surface-container text-text-primary font-label-pill text-label-pill flex items-center gap-1.5 transition-all text-xs border border-border-subtle"
            >
              <MessageSquare className="w-3.5 h-3.5" /> Community Discord
            </a>
            <button
              onClick={() => setShowHotkeysModal(true)}
              className="px-3.5 py-1.5 rounded-full bg-surface-container-low hover:bg-surface-container text-text-primary font-label-pill text-label-pill flex items-center gap-1.5 transition-all text-xs border border-border-subtle cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5" /> API &amp; Webhooks
            </button>
            <button
              onClick={() => {
                setOpenFaqIndex(1);
                const faqEl = document.getElementById('faq-accordion');
                if (faqEl) faqEl.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-3.5 py-1.5 rounded-full bg-surface-container-low hover:bg-surface-container text-text-primary font-label-pill text-label-pill flex items-center gap-1.5 transition-all text-xs border border-border-subtle cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Security &amp; SOC2
            </button>
            <button
              onClick={() => setShowHotkeysModal(true)}
              className="px-3.5 py-1.5 rounded-full bg-surface-dark text-white font-label-pill text-label-pill flex items-center gap-1.5 transition-all text-xs cursor-pointer shadow-sm"
            >
              <Keyboard className="w-3.5 h-3.5" /> Press ? for Hotkeys
            </button>
          </div>
        </section>

      </div>

      {/* ── INTERACTIVE MODAL: AI SUPPORT CONCIERGE ── */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
          <div className="w-full sm:max-w-lg bg-surface-light rounded-t-3xl sm:rounded-2xl shadow-2xl border border-border-subtle flex flex-col max-h-[85vh] sm:max-h-[600px] overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 bg-gradient-to-r from-surface-dark to-[#1a1b24] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-hero-mint/20 border border-hero-mint/40 flex items-center justify-center text-hero-mint">
                  ✦
                </div>
                <div>
                  <h4 className="text-sm font-bold flex items-center gap-1.5">
                    CareerCopilot AI Concierge
                    <span className="text-[10px] px-2 py-0.2 rounded-full bg-hero-mint text-surface-dark font-bold">
                      Live
                    </span>
                  </h4>
                  <p className="text-[11px] text-text-tertiary">Real-time troubleshooting &amp; ATS guidance</p>
                </div>
              </div>
              <button
                onClick={() => setShowAiModal(false)}
                className="p-1 rounded-lg text-text-tertiary hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-surface-container-low/30 text-sm">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.sender === 'ai' && (
                    <div className="w-7 h-7 rounded-full bg-surface-dark text-hero-mint flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">
                      ✦
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-surface-dark text-white rounded-tr-none'
                        : 'bg-white border border-border-subtle text-text-primary shadow-sm rounded-tl-none'
                    }`}
                  >
                    <p>{msg.text}</p>
                    <span
                      className={`text-[10px] block mt-1 ${
                        msg.sender === 'user' ? 'text-white/60 text-right' : 'text-text-tertiary'
                      }`}
                    >
                      {msg.time}
                    </span>
                  </div>
                </div>
              ))}
              {aiTyping && (
                <div className="flex gap-2 items-center text-xs text-text-secondary bg-white p-3 rounded-2xl w-fit border border-border-subtle">
                  <div className="w-2 h-2 rounded-full bg-hero-mint animate-bounce" />
                  <div className="w-2 h-2 rounded-full bg-hero-mint animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2 h-2 rounded-full bg-hero-mint animate-bounce [animation-delay:0.4s]" />
                  <span className="ml-1 text-text-tertiary">Analyzing knowledge graph...</span>
                </div>
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendChatMessage} className="p-3 bg-surface-light border-t border-border-subtle flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about ATS scoring, audio fixes, or billing..."
                className="flex-1 bg-surface-container-low rounded-full px-4 py-2.5 text-xs sm:text-sm outline-none border border-border-subtle focus:border-hero-mint text-text-primary"
              />
              <button
                type="submit"
                disabled={!chatInput.trim()}
                className="w-10 h-10 rounded-full bg-surface-dark text-white flex items-center justify-center disabled:opacity-40 hover:bg-surface-dark/90 transition-all flex-shrink-0"
              >
                <Send className="w-4 h-4 text-hero-mint" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── INTERACTIVE MODAL: KEYBOARD HOTKEYS & API ── */}
      {showHotkeysModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-surface-light rounded-2xl p-6 shadow-2xl border border-border-subtle flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div className="flex items-center gap-2">
                <Keyboard className="w-5 h-5 text-primary" />
                <h3 className="font-title-sm text-text-primary font-bold">Workspace Shortcuts</h3>
              </div>
              <button
                onClick={() => setShowHotkeysModal(false)}
                className="p-1 rounded-lg text-text-tertiary hover:text-text-primary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs text-text-secondary">
              <div className="flex justify-between items-center py-1">
                <span>Quick Search Documentation</span>
                <kbd className="font-mono bg-surface-container-low border border-border-subtle px-2 py-0.5 rounded text-text-primary font-semibold">
                  ⌘K / Ctrl+K
                </kbd>
              </div>
              <div className="flex justify-between items-center py-1">
                <span>Open Keyboard Hotkeys</span>
                <kbd className="font-mono bg-surface-container-low border border-border-subtle px-2 py-0.5 rounded text-text-primary font-semibold">
                  ?
                </kbd>
              </div>
              <div className="flex justify-between items-center py-1">
                <span>Navigate to Dashboard</span>
                <kbd className="font-mono bg-surface-container-low border border-border-subtle px-2 py-0.5 rounded text-text-primary font-semibold">
                  G then D
                </kbd>
              </div>
              <div className="flex justify-between items-center py-1">
                <span>Submit Ticket</span>
                <kbd className="font-mono bg-surface-container-low border border-border-subtle px-2 py-0.5 rounded text-text-primary font-semibold">
                  ⌘ + Enter
                </kbd>
              </div>
            </div>
            <div className="pt-2 border-t border-border-subtle">
              <button
                onClick={() => setShowHotkeysModal(false)}
                className="w-full py-2 rounded-xl bg-surface-dark text-white text-xs font-semibold hover:bg-surface-dark/90 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── INTERACTIVE MODAL: SYSTEM STATUS DETAILS ── */}
      {showStatusModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-surface-light rounded-2xl p-6 shadow-2xl border border-border-subtle flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-success-green animate-pulse" />
                <h3 className="font-title-sm text-text-primary font-bold">System Status Dashboard</h3>
              </div>
              <button
                onClick={() => setShowStatusModal(false)}
                className="p-1 rounded-lg text-text-tertiary hover:text-text-primary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-surface-container-low rounded-xl flex justify-between items-center">
                <div>
                  <p className="font-semibold text-text-primary">AST Diagnostic Engine v4.8</p>
                  <p className="text-[11px] text-text-secondary">Uptime: 99.99% • Latency: 112ms</p>
                </div>
                <span className="text-success-green font-bold">Operational</span>
              </div>
              <div className="p-3 bg-surface-container-low rounded-xl flex justify-between items-center">
                <div>
                  <p className="font-semibold text-text-primary">Neural Audio Synthesizer</p>
                  <p className="text-[11px] text-text-secondary">Uptime: 99.95% • Latency: 84ms</p>
                </div>
                <span className="text-success-green font-bold">Operational</span>
              </div>
              <div className="p-3 bg-surface-container-low rounded-xl flex justify-between items-center">
                <div>
                  <p className="font-semibold text-text-primary">Webhook &amp; OAuth Pipes</p>
                  <p className="text-[11px] text-text-secondary">Uptime: 100% • Latency: 42ms</p>
                </div>
                <span className="text-success-green font-bold">Operational</span>
              </div>
            </div>
            <div className="pt-2 border-t border-border-subtle">
              <button
                onClick={() => setShowStatusModal(false)}
                className="w-full py-2 rounded-xl bg-surface-dark text-white text-xs font-semibold hover:bg-surface-dark/90 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

export default HelpSupport;
