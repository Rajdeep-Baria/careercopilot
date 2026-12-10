const { PDFParse } = require('pdf-parse');

/**
 * Broad technical and professional skills dictionary for keyword detection across disciplines
 */
const SKILLS_DICTIONARY = [
  // Frontend
  'React', 'JavaScript', 'TypeScript', 'Node.js', 'Express', 'Next.js', 'Vue', 'Angular', 'Svelte',
  'HTML', 'HTML5', 'CSS', 'CSS3', 'Tailwind CSS', 'Sass', 'Less', 'Redux', 'Redux Toolkit', 'Zustand', 'GraphQL',
  'REST APIs', 'REST', 'Figma', 'UI/UX Design', 'Webpack', 'Vite', 'Babel', 'Jest', 'Cypress', 'Playwright', 'Vitest',
  // Backend & Languages
  'Python', 'Django', 'Flask', 'FastAPI', 'Java', 'Spring Boot', 'C++', 'C#', '.NET', 'ASP.NET',
  'Go', 'Golang', 'Rust', 'PHP', 'Laravel', 'Ruby', 'Rails', 'Ruby on Rails', 'Swift', 'Kotlin', 'Scala',
  // Databases & Caching
  'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'SQLite', 'Prisma', 'Mongoose', 'Cassandra', 'DynamoDB', 'Elasticsearch',
  // Cloud & DevOps
  'Docker', 'Kubernetes', 'AWS', 'Amazon Web Services', 'GCP', 'Google Cloud', 'Azure', 'CI/CD', 'GitHub Actions',
  'Git', 'Linux', 'Terraform', 'Ansible', 'Microservices', 'System Design', 'Serverless', 'Kafka', 'RabbitMQ',
  // AI & Data
  'Machine Learning', 'Deep Learning', 'Data Analysis', 'Data Engineering', 'Pandas', 'NumPy', 'TensorFlow', 'PyTorch',
  'Scikit-learn', 'NLP', 'Computer Vision', 'Generative AI', 'LLMs',
  // General & Methodologies
  'Agile', 'Scrum', 'Jira', 'WebSockets', 'OAuth', 'JWT', 'Firebase', 'Supabase', 'Web Vitals', 'Performance Optimization',
  // Healthcare / Clinical (Domain-flexible)
  'Patient Care', 'ICU', 'Critical Care', 'BLS', 'ACLS', 'PALS', 'Telemetry', 'Ventilator Management', 'EMR', 'EHR', 'IV Therapy'
];

/**
 * Action verbs indicating impactful bullet points
 */
const ACTION_VERBS = [
  'built', 'developed', 'architected', 'designed', 'implemented', 'optimized',
  'led', 'managed', 'spearheaded', 'scaled', 'improved', 'increased', 'decreased',
  'reduced', 'delivered', 'created', 'engineered', 'launched', 'automated', 'integrated',
  'refactored', 'orchestrated', 'streamlined', 'monitored', 'administered', 'trained'
];

/**
 * Parse raw text from PDF buffer or text input
 */
const parseResumeText = async (bufferOrString) => {
  let text = '';

  if (Buffer.isBuffer(bufferOrString)) {
    let parser = null;
    try {
      parser = new PDFParse({ data: bufferOrString });
      await parser.load();
      const textResult = await parser.getText();
      text = (textResult && textResult.text) ? textResult.text : (typeof textResult === 'string' ? textResult : '');
      if (!text || text.trim().length === 0) {
        const emptyErr = new Error('PDF document contains no readable text or is corrupted');
        emptyErr.statusCode = 400;
        emptyErr.code = 'CORRUPTED_PDF';
        throw emptyErr;
      }
    } catch (err) {
      if (err.code === 'CORRUPTED_PDF') throw err;
      const corruptErr = new Error('Corrupted or unreadable PDF document. Please upload a valid PDF.');
      corruptErr.statusCode = 400;
      corruptErr.code = 'CORRUPTED_PDF';
      throw corruptErr;
    } finally {
      if (parser && typeof parser.destroy === 'function') {
        try { await parser.destroy(); } catch (_) {}
      }
    }
  } else if (typeof bufferOrString === 'string') {
    text = bufferOrString;
  }

  // Normalize text
  const cleanText = text.replace(/\r\n/g, '\n').replace(/\t/g, ' ');
  const rawLines = cleanText.split('\n').map((l) => l.trim()).filter(Boolean);

  // Section Headers Categorizer
  const sectionMap = {
    summary: [],
    experience: [],
    education: [],
    projects: [],
    skills: [],
    other: []
  };

  let currentSection = 'summary';

  const isHeader = (line) => {
    const l = line.toLowerCase().replace(/[:#*_-]/g, '').trim();
    if (/^(professional\s+summary|summary|profile|about\s*me|objective|executive\s+summary)$/i.test(l)) return 'summary';
    if (/^(work\s+experience|professional\s+experience|experience|employment\s+history|work\s+history)$/i.test(l)) return 'experience';
    if (/^(education|academic\s+background|academic\s+history|degrees|qualifications)$/i.test(l)) return 'education';
    if (/^(projects|personal\s+projects|key\s+projects|selected\s+projects|technical\s+projects)$/i.test(l)) return 'projects';
    if (/^(skills|technical\s+skills|core\s+competencies|technologies|tools\s*&\s*technologies)$/i.test(l)) return 'skills';
    return null;
  };

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    const detectedHeader = isHeader(line);
    if (detectedHeader) {
      currentSection = detectedHeader;
      continue;
    }
    sectionMap[currentSection].push(line);
  }

  // 1. Extract Skills (Section extraction + dictionary keyword scanning)
  const skillsSet = new Set();

  // Extract from skills section
  for (const line of sectionMap.skills) {
    const tokens = line.split(/[,|•·\t]/).map((s) => s.trim().replace(/^[-*•]\s*/, '')).filter((s) => s.length > 1 && s.length < 35);
    for (const token of tokens) {
      if (token && !isHeader(token)) {
        skillsSet.add(token);
      }
    }
  }

  // Keyword dictionary detection across full text
  for (const skill of SKILLS_DICTIONARY) {
    const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(cleanText)) {
      skillsSet.add(skill);
    }
  }

  const detectedSkills = Array.from(skillsSet);

  // 1b. Extract Contact Info
  const emailMatch = (cleanText.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/) || [])[0] || '';
  const phoneMatch = (cleanText.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/) || [])[0] || '';
  const linkedinMatch = (cleanText.match(/linkedin\.com\/in\/[a-zA-Z0-9_-]+/i) || [])[0] || '';
  const githubMatch = (cleanText.match(/(?:github\.com\/[a-zA-Z0-9_-]+|gitlab\.com\/[a-zA-Z0-9_-]+)/i) || [])[0] || '';
  const locationMatch = (cleanText.match(/\b(?:[A-Z][a-zA-Z\s]+,\s*[A-Z]{2}\b|[A-Z][a-zA-Z\s]+,\s*(?:USA|United States|India|Canada|UK|United Kingdom|Remote|San Francisco|New York|Seattle|Austin|London|Bengaluru|Bangalore|Berlin))\b/i) || [])[0] || '';

  const contact = {
    email: emailMatch,
    phone: phoneMatch,
    linkedin: linkedinMatch,
    github: githubMatch,
    location: locationMatch
  };

  // 2. Extract Professional Summary
  let summary = '';
  if (sectionMap.summary.length > 0) {
    summary = sectionMap.summary.slice(0, 4).join(' ').replace(/^summary[:\s-]*/i, '').trim();
  } else if (rawLines.length > 1) {
    // If no explicit summary header, check first lines after header
    const candidateLines = rawLines.slice(1, 4).filter((l) => !isHeader(l) && l.length > 30);
    if (candidateLines.length > 0) {
      summary = candidateLines.join(' ');
    }
  }

  // 3. Extract Experience Entries
  const parsedExperience = [];
  const expLines = sectionMap.experience;

  if (expLines.length > 0) {
    let currentJob = null;
    const dateRegex = /\b(19\d\d|20\d\d|present|current)\b/i;

    for (let i = 0; i < expLines.length; i++) {
      const line = expLines[i];
      const isBullet = /^[-*•\d.]\s+/.test(line);

      // Check if line looks like a job title / company / date header
      const hasDate = dateRegex.test(line);
      const hasAtSeparator = /\s+(at|@|\||-)\s+/i.test(line);

      if (!isBullet && (hasDate || hasAtSeparator || (!currentJob && line.length < 80))) {
        if (currentJob) {
          parsedExperience.push(currentJob);
        }

        let title = line;
        let company = 'Company';
        let startDate = '';
        let endDate = 'Present';

        // Extract dates if in line
        const dateMatches = line.match(/\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|January|February|March|April|May|June|July|August|September|October|November|December)?\s*\d{4})\s*(?:-|–|to)\s*(\d{4}|present|current)/i);
        if (dateMatches) {
          startDate = dateMatches[1];
          endDate = dateMatches[2];
        }

        // Clean line of dates for title/company parsing
        const cleanedHeader = line.replace(/\([^)]*\)/g, '').replace(/\[[^\]]*\]/g, '').trim();
        if (cleanedHeader.includes(' at ')) {
          const parts = cleanedHeader.split(/\s+at\s+/i);
          title = parts[0].trim();
          company = parts[1].split(/[-–|,]/)[0].trim();
        } else if (cleanedHeader.includes(' - ') || cleanedHeader.includes(' | ')) {
          const parts = cleanedHeader.split(/\s*[-–|]\s*/);
          title = parts[0].trim();
          company = (parts[1] || 'Company').trim();
        }

        currentJob = {
          title: title || 'Professional Role',
          company: company || 'Organization',
          startDate: startDate || '2021',
          endDate: endDate || 'Present',
          isCurrent: /present|current/i.test(endDate),
          description: '',
          achievements: []
        };
      } else if (currentJob) {
        const cleanBullet = line.replace(/^[-*•\d.]\s*/, '').trim();
        if (cleanBullet.length > 5) {
          currentJob.achievements.push(cleanBullet);
          if (!currentJob.description) {
            currentJob.description = cleanBullet;
          }
        }
      } else {
        // First experience line without header
        currentJob = {
          title: line,
          company: 'Organization',
          startDate: '2022',
          endDate: 'Present',
          isCurrent: true,
          description: line,
          achievements: []
        };
      }
    }
    if (currentJob) {
      parsedExperience.push(currentJob);
    }
  }

  // 4. Extract Projects
  const parsedProjects = [];
  const projLines = sectionMap.projects;

  if (projLines.length > 0) {
    let currentProj = null;
    for (const line of projLines) {
      const isBullet = /^[-*•\d.]\s+/.test(line);
      if (!isBullet && line.length < 80 && !currentProj) {
        const titleParts = line.split(/[-–|:]/);
        currentProj = {
          title: titleParts[0].trim(),
          description: titleParts[1] ? titleParts[1].trim() : '',
          technologies: [],
          link: (line.match(/https?:\/\/[^\s]+/i) || [''])[0]
        };
      } else if (currentProj) {
        const cleanBullet = line.replace(/^[-*•\d.]\s*/, '').trim();
        if (!currentProj.description) {
          currentProj.description = cleanBullet;
        }
        // Match technologies in project
        for (const s of detectedSkills) {
          if (new RegExp(`\\b${s}\\b`, 'i').test(line) && !currentProj.technologies.includes(s)) {
            currentProj.technologies.push(s);
          }
        }
        parsedProjects.push(currentProj);
        currentProj = null;
      }
    }
    if (currentProj) parsedProjects.push(currentProj);
  }

  // 5. Extract Education
  const parsedEducation = [];
  const eduLines = sectionMap.education;
  const eduKeywords = ['bachelor', 'master', 'ph.d', 'phd', 'b.s.', 'b.tech', 'm.s.', 'computer science', 'engineering', 'university', 'college', 'institute', 'school', 'degree', 'bsn', 'rn'];

  for (let i = 0; i < eduLines.length; i++) {
    const line = eduLines[i];
    if (eduKeywords.some((k) => line.toLowerCase().includes(k))) {
      const gradYear = (line.match(/\b(19\d\d|20\d\d)\b/) || [])[1] || '2023';
      const gpa = (line.match(/\bGPA[:\s]*([0-4]\.\d+)/i) || [])[1] || '';
      parsedEducation.push({
        degree: line.split(/[-–|,]/)[0].trim(),
        institution: eduLines[i + 1] || 'Accredited Institution',
        graduationYear: gradYear,
        gpa
      });
      i++; // Skip next line if consumed as institution
    }
  }

  // 6. Metrics & Impact Calculation
  let hasQuantifiableMetrics = false;
  const metricRegex = /\b(\d+%\b|\$\d+|\d+\+?\s*(users|clients|requests|ms|seconds|engineers|team|projects|times|patients|beds|cases))/i;
  let actionVerbCount = 0;

  for (const line of rawLines) {
    if (metricRegex.test(line)) {
      hasQuantifiableMetrics = true;
    }
    const words = line.toLowerCase().split(/\s+/);
    for (const w of words) {
      if (ACTION_VERBS.includes(w)) {
        actionVerbCount++;
        break;
      }
    }
  }

  // Dynamic Score Computation based on actual parsed contents
  const wordCount = cleanText.split(/\s+/).length;
  let formattingScore = 70;
  if (wordCount > 100 && wordCount < 1200) formattingScore += 15;
  if (rawLines.length > 10) formattingScore += 10;
  if (sectionMap.experience.length > 0 && sectionMap.education.length > 0) formattingScore += 5;
  formattingScore = Math.min(formattingScore, 98);

  let contentScore = 65;
  if (hasQuantifiableMetrics) contentScore += 15;
  if (actionVerbCount >= 4) contentScore += 10;
  if (detectedSkills.length >= 6) contentScore += 8;
  contentScore = Math.min(contentScore, 95);

  let atsScore = 68;
  if (detectedSkills.length >= 5) atsScore += 10;
  if (detectedSkills.length >= 10) atsScore += 10;
  if (summary) atsScore += 5;
  if (parsedEducation.length > 0) atsScore += 5;
  atsScore = Math.min(atsScore, 99);

  const overallScore = Math.round((formattingScore * 0.25) + (contentScore * 0.35) + (atsScore * 0.4));

  // Dynamic Strengths & Recommendations based on actual data
  const strengths = [];
  if (detectedSkills.length >= 5) {
    strengths.push(`Identified ${detectedSkills.length} key domain skills cleanly aligned with ATS parsing standards.`);
  } else {
    strengths.push('Clean layout structure readable by automated applicant tracking parsers.');
  }

  if (hasQuantifiableMetrics) {
    strengths.push('Demonstrates impact with measurable, quantitative metrics in work accomplishments.');
  } else {
    strengths.push('Standard sequential career chronology easy for hiring managers to trace.');
  }

  if (actionVerbCount >= 4) {
    strengths.push('Strong use of decisive impact action verbs demonstrating direct ownership.');
  }

  const weaknesses = [];
  const recommendations = [];

  if (!hasQuantifiableMetrics) {
    weaknesses.push('Limited measurable outcomes or quantifiable percentage improvements in experience bullets.');
    recommendations.push('Incorporate at least 2-3 specific metrics (e.g. % performance increase, scale of users/data handled).');
  }

  if (!summary) {
    weaknesses.push('No dedicated professional summary statement detected at the top of the resume.');
    recommendations.push('Add a 2-3 sentence executive summary targeted towards your specific desired role.');
  }

  if (detectedSkills.length < 5) {
    weaknesses.push('Low skill keyword density in technical and core competency sections.');
    recommendations.push('List core technical competencies, libraries, and certifications explicitly.');
  }

  if (recommendations.length === 0) {
    recommendations.push('Continuously calibrate resume bullet points against specific job descriptions before applying.');
  }

  return {
    parsedData: {
      contact,
      summary: summary || (rawLines[0] ? `Professional with experience in ${detectedSkills.slice(0, 3).join(', ') || 'specialized domain'}.` : ''),
      skills: detectedSkills,
      experience: parsedExperience,
      education: parsedEducation,
      projects: parsedProjects,
      certifications: [],
      achievements: []
    },
    analysis: {
      score: overallScore,
      atsScore,
      formattingScore,
      contentScore,
      strengths,
      weaknesses,
      missingSections: !summary ? ['Summary'] : [],
      recommendations
    }
  };
};

module.exports = {
  parseResumeText,
  SKILLS_DICTIONARY
};
