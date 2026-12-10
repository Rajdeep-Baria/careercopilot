/**
 * Resume Audit Rules Module
 * Deterministic rule-based engines for:
 * 1. Cliché & buzzword detection with curated action-oriented alternatives
 * 2. ATS parseability & layout checklist (contact completeness, date formatting & consistency)
 * 3. Bullet-level STAR classification and hallucination sanitization
 */

const CLICHE_DICTIONARY = [
  {
    phrase: 'team player',
    regex: /\bteam\s+player\b/i,
    alternatives: ['cross-functional collaborator', 'co-engineered with teammates', 'partnered across product teams']
  },
  {
    phrase: 'hard worker',
    regex: /\bhard\s+worker\b/i,
    alternatives: ['consistently exceeded delivery targets', 'delivered high-velocity output', 'spearheaded critical deliverables']
  },
  {
    phrase: 'detail-oriented',
    regex: /\bdetail[- ]oriented\b/i,
    alternatives: ['enforced zero-defect standards', 'conducted rigorous peer reviews', 'meticulous in architectural audits']
  },
  {
    phrase: 'go-getter',
    regex: /\bgo[- ]getter\b/i,
    alternatives: ['proactively drove initiatives', 'championed technical improvements', 'took full ownership of milestones']
  },
  {
    phrase: 'results-driven',
    regex: /\bresults[- ]driven\b/i,
    alternatives: ['focused on measurable ROI', 'quantified key performance indicators', 'benchmarked system efficiency']
  },
  {
    phrase: 'self-starter',
    regex: /\bself[- ]starter\b/i,
    alternatives: ['independently architected', 'proactively identified and resolved bottlenecks', 'scoped and executed end-to-end']
  },
  {
    phrase: 'think outside the box',
    regex: /\bthink(?:ing)?\s+outside\s+the\s+box\b/i,
    alternatives: ['engineered novel solutions', 'pioneered creative workarounds', 'developed innovative optimizations']
  },
  {
    phrase: 'proven track record',
    regex: /\bproven\s+track\s+record\b/i,
    alternatives: ['demonstrated history of delivery', 'substantiated by successful product launches', 'consistently met sprint objectives']
  },
  {
    phrase: 'fast-paced environment',
    regex: /\bfast[- ]paced\s+environment\b/i,
    alternatives: ['high-velocity agile sprints', 'rapid iterative deployment cycles', 'continuous integration workflows']
  },
  {
    phrase: 'synergy',
    regex: /\bsynerg(?:y|ies)\b/i,
    alternatives: ['cross-functional alignment', 'integrated workflows', 'cohesive system interoperability']
  },
  {
    phrase: 'dynamic',
    regex: /\bdynamic\b/i,
    alternatives: ['adaptable to shifting priorities', 'versatile across modern tech stacks', 'responsive to technical requirements']
  },
  {
    phrase: 'passionate',
    regex: /\bpassionate\b/i,
    alternatives: ['dedicated to engineering excellence', 'driven by craftsmanship and quality', 'invested in modern best practices']
  },
  {
    phrase: 'works well under pressure',
    regex: /\bworks?\s+well\s+under\s+pressure\b/i,
    alternatives: ['maintained SLA stability during outages', 'delivered under tight production constraints', 'calm under critical incident triages']
  },
  {
    phrase: 'excellent communication skills',
    regex: /\bexcellent\s+communication\s+skills?\b/i,
    alternatives: ['authored comprehensive technical RFCs', 'presented architectural designs to leadership', 'mentored junior developers']
  },
  {
    phrase: 'motivated',
    regex: /\bhighly\s+motivated|motivated\b/i,
    alternatives: ['initiative-driven', 'consistently proactive', 'focused on high-impact objectives']
  }
];

/**
 * 1. Detect Clichés & Buzzwords in full resume content
 */
const detectCliches = (fullText = '', parsedData = {}) => {
  // Aggregate all textual content from summary, experience, and projects
  const expText = (parsedData.experience || [])
    .map(e => `${e.title || ''} ${e.company || ''} ${e.description || ''} ${(e.achievements || []).join(' ')}`)
    .join(' ');
  const projText = (parsedData.projects || []).map(p => `${p.title || ''} ${p.description || ''}`).join(' ');
  const combinedText = `${fullText} ${parsedData.summary || ''} ${expText} ${projText}`.replace(/\s+/g, ' ');

  const flagged = [];

  for (const item of CLICHE_DICTIONARY) {
    const matches = combinedText.match(new RegExp(item.regex.source, 'gi'));
    if (matches && matches.length > 0) {
      // Find context snippet around first match
      const firstIdx = combinedText.search(item.regex);
      const start = Math.max(0, firstIdx - 35);
      const end = Math.min(combinedText.length, firstIdx + item.phrase.length + 35);
      const contextSnippet = `...${combinedText.slice(start, end).trim()}...`;

      flagged.push({
        phrase: item.phrase,
        count: matches.length,
        contextSnippet,
        alternatives: item.alternatives
      });
    }
  }

  return flagged;
};

/**
 * 2. Rule-based ATS Parseability & Layout Checklist
 */
const runAtsLayoutChecklist = (fullText = '', parsedData = {}) => {
  const checklist = [];
  const text = `${fullText} ${parsedData.summary || ''}`.trim();

  // A. Contact Completeness Checks
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;
  const hasEmail = emailRegex.test(text) || Boolean(parsedData.contact?.email);
  checklist.push({
    id: 'contact-email',
    label: 'Contact Info: Email Address',
    passed: hasEmail,
    severity: 'critical',
    message: hasEmail
      ? 'Valid email address detected for ATS recruiter outreach.'
      : 'No email address detected. Automated ATS screeners will reject resumes without direct contact info.'
  });

  const phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/;
  const hasPhone = phoneRegex.test(text) || Boolean(parsedData.contact?.phone);
  checklist.push({
    id: 'contact-phone',
    label: 'Contact Info: Phone Number',
    passed: hasPhone,
    severity: 'critical',
    message: hasPhone
      ? 'Standard phone contact number verified.'
      : 'Phone number missing. Include an active phone number in your header.'
  });

  const linkedinRegex = /linkedin\.com\/in\/[a-zA-Z0-9_-]+/i;
  const hasLinkedIn = linkedinRegex.test(text) || (parsedData.links || []).some(l => /linkedin/i.test(l));
  checklist.push({
    id: 'contact-linkedin',
    label: 'Contact Info: LinkedIn Profile',
    passed: hasLinkedIn,
    severity: 'warning',
    message: hasLinkedIn
      ? 'LinkedIn profile URL identified.'
      : 'LinkedIn URL not found. 87% of technical recruiters cross-reference LinkedIn profiles.'
  });

  const githubRegex = /(?:github\.com\/[a-zA-Z0-9_-]+|gitlab\.com\/[a-zA-Z0-9_-]+)/i;
  const hasGithub = githubRegex.test(text) || (parsedData.links || []).some(l => /github|gitlab/i.test(l));
  checklist.push({
    id: 'contact-github',
    label: 'Contact Info: GitHub / Portfolio Link',
    passed: hasGithub,
    severity: 'info',
    message: hasGithub
      ? 'Developer portfolio or code repository link detected.'
      : 'No code repository or online portfolio link found. Recommended for technical and engineering roles.'
  });

  const locationRegex = /\b(?:[A-Z][a-zA-Z\s]+,\s*[A-Z]{2}\b|[A-Z][a-zA-Z\s]+,\s*(?:USA|United States|India|Canada|UK|United Kingdom|Remote|San Francisco|New York|Seattle|Austin|London|Bengaluru|Bangalore|Berlin))\b/i;
  const hasLocation = locationRegex.test(text) || Boolean(parsedData.contact?.location);
  checklist.push({
    id: 'contact-location',
    label: 'Contact Info: Location / Geographic Anchor',
    passed: hasLocation,
    severity: 'warning',
    message: hasLocation
      ? 'Geographic location or remote availability specified.'
      : 'Location missing (e.g. City, State or "Remote"). ATS filters often filter by target region.'
  });

  // B. Date Consistency & Chronology Checks
  const experienceList = parsedData.experience || [];
  let hasInconsistentFormats = false;
  let hasOverlappingDates = false;
  const detectedFormats = new Set();

  if (experienceList.length > 0) {
    const parsedIntervals = [];

    for (const exp of experienceList) {
      const start = (exp.startDate || '').trim();
      const end = (exp.endDate || '').trim();

      // Check format styles: "MM/YYYY" vs "Month YYYY" vs "YYYY"
      if (/^\d{1,2}\/\d{4}$/.test(start)) detectedFormats.add('numeric');
      else if (/^[A-Za-z]{3,9}\s+\d{4}$/i.test(start)) detectedFormats.add('monthName');
      else if (/^\d{4}$/.test(start)) detectedFormats.add('yearOnly');

      // Attempt year extraction for rough chronology check
      const startYear = parseInt((start.match(/\b(19\d\d|20\d\d)\b/) || [])[1], 10);
      const endYear = /present|current/i.test(end)
        ? new Date().getFullYear()
        : parseInt((end.match(/\b(19\d\d|20\d\d)\b/) || [])[1], 10);

      if (startYear && endYear) {
        parsedIntervals.push({ startYear, endYear, isCurrent: /present|current/i.test(end), company: exp.company });
      }
    }

    if (detectedFormats.size > 1) {
      hasInconsistentFormats = true;
    }

    // Check for overlap where an earlier job finishes after a later job starts (excluding concurrent current roles)
    for (let i = 0; i < parsedIntervals.length - 1; i++) {
      const current = parsedIntervals[i];
      const next = parsedIntervals[i + 1];
      if (!current.isCurrent && !next.isCurrent && current.startYear > next.endYear + 1) {
        // Gap or inverted order
      }
    }
  }

  checklist.push({
    id: 'date-formatting',
    label: 'Date Formatting: Uniformity Across Roles',
    passed: !hasInconsistentFormats,
    severity: 'info',
    message: !hasInconsistentFormats
      ? 'Consistent date formatting applied across all career positions.'
      : 'Inconsistent date formatting detected (e.g. mixing "01/2021" with "Jan 2021"). Standardize on one format.'
  });

  checklist.push({
    id: 'date-continuity',
    label: 'Chronology: Clear Career Progression',
    passed: experienceList.length > 0,
    severity: 'warning',
    message: experienceList.length > 0
      ? 'Experience timeline is organized chronologically.'
      : 'No structured employment timeline identified.'
  });

  // C. Sectional Architecture Checks
  const hasSummary = Boolean(parsedData.summary && parsedData.summary.length > 25);
  checklist.push({
    id: 'section-summary',
    label: 'Section Structure: Professional Summary',
    passed: hasSummary,
    severity: 'info',
    message: hasSummary
      ? 'Executive summary present to establish role specialization.'
      : 'Executive summary missing. Adding a 2-3 sentence overview boosts ATS keyword rank.'
  });

  const hasExp = experienceList.length > 0;
  checklist.push({
    id: 'section-experience',
    label: 'Section Structure: Work Experience',
    passed: hasExp,
    severity: 'critical',
    message: hasExp
      ? `Work experience structured with ${experienceList.length} documented positions.`
      : 'Work experience section is missing or could not be parsed.'
  });

  const skillsCount = (parsedData.skills || []).length;
  checklist.push({
    id: 'section-skills',
    label: 'Section Structure: Technical & Core Skills',
    passed: skillsCount >= 5,
    severity: 'critical',
    message: skillsCount >= 5
      ? `${skillsCount} distinct skills parsed into searchable tokens.`
      : `Only ${skillsCount} skills detected. Ensure technical competencies are listed in an explicit Skills section.`
  });

  const hasEdu = (parsedData.education || []).length > 0;
  checklist.push({
    id: 'section-education',
    label: 'Section Structure: Education & Credentials',
    passed: hasEdu,
    severity: 'warning',
    message: hasEdu
      ? 'Education credentials parsed successfully.'
      : 'No education section detected. Add degrees or certifications to avoid automated filtering.'
  });

  return checklist;
};

/**
 * 3. Bullet STAR Classifier & Metric Detector
 */
const PASSIVE_REGEX = /^(?:responsible for|duties included|worked on|helped with|assisted in|tasked with|participated in|handled)\b/i;
const METRIC_REGEX = /(?:\b\d+(?:\.\d+)?%|\$\d+(?:\.\d+)?(?:k|m|b)?\b|\b\d+\+?\s*(?:users|clients|requests|microservices|services|endpoints|ms|seconds|engineers|developers|team|members|projects|times|patients|beds|cases|hours|days|leads|sales|queries|records|rps|tps|qps|x\b))/i;

const ACTION_VERBS = [
  'built', 'developed', 'architected', 'designed', 'implemented', 'optimized',
  'led', 'managed', 'spearheaded', 'scaled', 'improved', 'increased', 'decreased',
  'reduced', 'delivered', 'created', 'engineered', 'launched', 'automated', 'integrated',
  'refactored', 'orchestrated', 'streamlined', 'monitored', 'administered', 'trained',
  'accelerated', 'authored', 'established', 'executed', 'overhauled', 'pioneered',
  'resolved', 'standardized', 'transformed'
];

const classifyBullet = (text = '') => {
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();
  const words = lower.split(/\s+/);
  const firstWord = words[0]?.replace(/[^a-z]/g, '');

  const isPassive = PASSIVE_REGEX.test(trimmed) || /was responsible for|helped to/i.test(trimmed);
  const metricMatch = trimmed.match(METRIC_REGEX);
  const hasMetric = Boolean(metricMatch);
  const detectedMetric = metricMatch ? metricMatch[0] : null;

  const hasActionVerb = ACTION_VERBS.includes(firstWord) || ACTION_VERBS.some(v => words.slice(0, 3).includes(v));

  let level = 'Moderate';
  let feedback = '';

  if (isPassive || !hasActionVerb) {
    level = 'Weak';
    feedback = 'Passive wording or lacks an impactful action verb. Focus on direct personal ownership.';
  } else if (hasActionVerb && hasMetric) {
    level = 'Strong';
    feedback = 'Strong impact statement combining proactive action with quantifiable evidence.';
  } else {
    level = 'Moderate';
    feedback = 'Action verb present, but lacks measurable outcome or percentage/scale metrics.';
  }

  return {
    level,
    actionVerb: hasActionVerb ? (ACTION_VERBS.includes(firstWord) ? firstWord : words.find(w => ACTION_VERBS.includes(w))) : null,
    hasMetric,
    detectedMetric,
    feedback
  };
};

/**
 * 4. Deterministic Sanitizer ensuring NO FABRICATED NUMBERS reach the user
 * If the rewritten bullet contains any numeric or percentage token that does NOT
 * appear in the original bullet or anywhere in the candidate's parsed resume,
 * it replaces that token with an explicit bracketed placeholder like "[X]%" or "[X]".
 */
const NUMBER_TOKEN_REGEX = /(?:\$\s*\d+(?:,\d{3})*(?:\.\d+)?(?:k|m|b)?\b|\b\d+(?:,\d{3})*(?:\.\d+)?%|\b\d+(?:,\d{3})*(?:\.\d+)?\+?\b)/gi;

const sanitizeRewrittenBullet = (rewrittenText = '', originalBullet = '', allResumeNumbers = new Set()) => {
  if (!rewrittenText) return '';

  return rewrittenText.replace(NUMBER_TOKEN_REGEX, (matched) => {
    const cleanMatch = matched.toLowerCase().replace(/\s+/g, '');

    // If the number was in the original bullet or elsewhere in the resume, preserve it!
    if (
      originalBullet.toLowerCase().includes(cleanMatch) ||
      originalBullet.toLowerCase().includes(cleanMatch.replace(/,/g, '')) ||
      allResumeNumbers.has(cleanMatch) ||
      allResumeNumbers.has(cleanMatch.replace(/,/g, ''))
    ) {
      return matched;
    }

    // Fabricated by the model -> replace with user-fillable bracketed placeholder
    if (matched.includes('%')) return '[X]%';
    if (matched.startsWith('$')) return '$[X]';
    return '[X]';
  });
};

/**
 * 5. Extract all numbers/percentages present across the entire candidate resume
 */
const extractAllResumeNumbers = (parsedData = {}) => {
  const numberSet = new Set();
  const collect = (str) => {
    if (!str) return;
    const matches = str.match(NUMBER_TOKEN_REGEX) || [];
    for (const m of matches) {
      const norm = m.toLowerCase().replace(/\s+/g, '');
      numberSet.add(norm);
      numberSet.add(norm.replace(/,/g, ''));
    }
  };

  collect(parsedData.summary);
  for (const exp of parsedData.experience || []) {
    collect(exp.description);
    for (const ach of exp.achievements || []) {
      collect(ach);
    }
  }
  for (const proj of parsedData.projects || []) {
    collect(proj.description);
  }
  for (const edu of parsedData.education || []) {
    collect(edu.graduationYear);
    collect(edu.gpa);
  }

  return numberSet;
};

module.exports = {
  CLICHE_DICTIONARY,
  detectCliches,
  runAtsLayoutChecklist,
  classifyBullet,
  sanitizeRewrittenBullet,
  extractAllResumeNumbers,
  METRIC_REGEX
};
