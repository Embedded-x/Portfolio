/**
 * Centralized portfolio data.
 * All UI copy, links, projects, experience, skills, effects toggles, and config live here.
 * Static assets in `public/` use `import.meta.env.BASE_URL` for GitHub Pages compatibility.
 *
 * IMPORTANT: No LeetCode or GitHub counts are hardcoded here. All metrics are
 * fetched dynamically via useLeetCodeStats and useGitHubStats.
 */
const base = import.meta.env.BASE_URL;

export const portfolioData = {
  /**
   * Toggle visual/interactive enhancements independently.
   * Set any key to `false` to disable that effect site-wide.
   */
  effects: {
    background: true,
    cursor: true,
    intro: true,
    tilt: true,
    terminal: true,
  },

  meta: {
    name: 'Tarun Kumar Garg',
    shortName: 'Tarun Kumar Garg',
    monogram: 'TG',
    year: 2026,
    defaultTitle: 'Tarun Kumar Garg — Full-Stack & AI Developer',
    awayTitle: 'Come back soon — Tarun Kumar Garg',
    skipToContentLabel: 'Skip to main content',
    resumeUrl: `${base}My%20Resume.pdf`,
    resumeFileName: 'Tarun_Kumar_Garg_Resume.pdf',
    backToTopLabel: 'Back to top',
  },

  nav: {
    links: [
      { id: 'about', label: 'About' },
      { id: 'projects', label: 'Projects' },
      { id: 'experience', label: 'Experience' },
      { id: 'skills', label: 'Skills' },
      { id: 'contact', label: 'Contact' },
    ],
    resumeLabel: 'Resume',
    commandHint: 'Ctrl K',
  },

  commandPalette: {
    placeholder: 'Type a command or search sections...',
    emptyLabel: 'No matching commands.',
    groups: {
      sections: 'Sections',
      links: 'Profiles',
      actions: 'Actions',
    },
    actions: {
      toggleTheme: 'Toggle Light / Dark Theme',
      downloadResume: 'Download Resume PDF',
      openTerminal: 'Open interactive terminal (`)',
    },
    shortcutHint: 'Esc to close',
  },

  terminal: {
    title: 'tarun@portfolio:~',
    prompt: 'tarun@dev:~$',
    welcomeLines: [
      'Interactive workspace shell. Type "help" for available commands.',
    ],
    placeholder: 'Type a command (e.g. help, projects, leetcode, github)...',
    unknownHint: 'Command not found. Type "help" to list supported commands.',
  },

  hero: {
    status: 'Open to internships',
    nameParts: ['Tarun', 'Kumar', 'Garg'],
    highlightedWordIndex: 2,
    role: 'B.Tech IT student building full-stack and AI-powered web apps',
    summary:
      'Focused on building reliable web applications with React, Node.js, Python, and practical LLM integrations.',
    currently: 'current focus: full-stack + LLM apps',
    primaryCta: {
      label: 'View Projects',
      href: '#projects',
    },
    secondaryCta: {
      label: 'Download Resume',
    },
    workspacePanel: {
      tabLabel: 'workspace.live',
      leetcodeTitle: 'LeetCode',
      githubTitle: 'GitHub',
      heatmapTitle: 'Last 3 months',
      floatingChips: ['React', 'FastAPI', 'Docker'],
    },
    marqueeRowOne: [
      'React',
      'Node.js',
      'FastAPI',
      'MongoDB',
      'Docker',
      'Python',
      'C++',
    ],
    marqueeRowTwo: [
      'Gemini API',
      'OpenRouter API',
      'Express.js',
      'MySQL',
      'Vite',
      'JavaScript',
      'Git',
    ],
    scrollLabel: 'Scroll',
  },

  githubConfig: {
    username: 'Embedded-x',
    profileUrl: 'https://github.com/Embedded-x',
    userApi: 'https://api.github.com/users/Embedded-x',
    reposApi: 'https://api.github.com/users/Embedded-x/repos?sort=pushed&per_page=5',
    timeoutMs: 4000,
  },

  socials: [
    {
      id: 'github',
      label: 'GitHub',
      href: 'https://github.com/Embedded-x',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/tarun-kumar-garg-b24632325',
    },
    {
      id: 'leetcode',
      label: 'LeetCode',
      href: 'https://leetcode.com/u/Tarun_garg08/',
    },
    {
      id: 'email',
      label: 'Email',
      href: 'mailto:tarunkumargarg614@gmail.com',
    },
  ],

  about: {
    id: 'about',
    label: '01 / About',
    heading: 'About',
    introTitle: 'Engineering from API to interface',
    paragraphs: [
      'I am a third-year B.Tech Information Technology student at JSS Academy of Technical Education, Noida, working across full-stack web development and applied generative AI.',
      'My work centers on taking web applications from API and database design through to responsive React interfaces, backed by consistent algorithmic problem solving in C++.',
    ],
    tiles: {
      education: {
        label: 'Education',
        title: 'B.Tech Information Technology',
        subtitle: 'JSS Academy of Technical Education, Noida (2024-2028)',
        metricLabel: 'CGPA',
        metricValue: '8.28 / 10',
      },
      focus: {
        label: 'Focus Areas',
        items: ['Full-Stack Web Development', 'AI / Machine Learning', 'Generative AI & LLMs'],
      },
      location: {
        label: 'Location',
        value: 'Noida, India',
        note: 'Available for remote & on-site internships',
      },
      leetcode: {
        label: 'LeetCode',
        languageNote: 'Primarily in C++',
        suffixTemplate: 'problems solved on LeetCode',
        fallbackText: 'View live problem-solving progress on LeetCode',
      },
    },
  },

  projects: {
    id: 'projects',
    label: '02 / Projects',
    heading: 'Projects',
    subheading:
      'Selected full-stack and AI applications deployed with live demos and source repositories.',
    liveDemoLabel: 'Live Demo',
    githubLabel: 'GitHub',
    previewComingSoonLabel: 'Preview coming soon',
    statusOnlineLabel: 'Online',
    statusWakingLabel: 'Waking up',
    renderColdStartNote: 'First load may take up to a minute while the server wakes up.',
    moreLink: {
      label: 'More on GitHub',
      href: 'https://github.com/Embedded-x',
    },
    items: [
      {
        id: 'shopsphere',
        index: '01',
        title: 'ShopSphere',
        displayUrl: 'shop-sphere-psi-eight.vercel.app',
        // Order: why it was built -> tech stack -> what it does
        summary:
          'Built to handle end-to-end e-commerce workflows across storefront and admin operations. Using React, Vite, Node.js, Express.js, MongoDB, and JWT, it provides product search and filters, cart management, order history, and an admin dashboard for managing products, orders, and users.',
        tech: ['React', 'Vite', 'Node.js', 'Express.js', 'MongoDB', 'JWT'],
        liveUrl: 'https://shop-sphere-psi-eight.vercel.app',
        githubUrl: 'https://github.com/Embedded-x/ShopSphere',
        screenshot: `${base}images/shopsphere.png`,
        screenshotAlt: 'ShopSphere e-commerce storefront and admin dashboard preview',
        hasRenderColdStart: true,
        note: 'Frontend on Vercel, API on Render, database on MongoDB Atlas.',
      },
      {
        id: 'quizgen-ai',
        index: '02',
        title: 'QuizGen-AI',
        displayUrl: 'quiz-gen-ai-amber.vercel.app',
        // Order: why it was built -> tech stack -> what it does
        summary:
          'Built to turn any topic into structured practice questions without manual authoring. Using React, Vite, FastAPI, Python, the OpenRouter API, and Docker, it creates multiple-choice quizzes through an LLM with selectable difficulty and question count.',
        tech: ['React', 'Vite', 'FastAPI', 'Python', 'OpenRouter API', 'Docker'],
        liveUrl: 'https://quiz-gen-ai-amber.vercel.app',
        githubUrl: 'https://github.com/Embedded-x/QuizGen-AI',
        screenshot: `${base}images/quizgen.png`,
        screenshotAlt: 'QuizGen-AI multiple-choice quiz generator interface preview',
        hasRenderColdStart: true,
        note: 'Copy-to-clipboard and PDF export. Docker Compose setup. Frontend on Vercel, API on Render.',
      },
      {
        id: 'music-player',
        index: '03',
        title: 'Music Player',
        displayUrl: 'embedded-x.github.io/HorizonTechX_MusicPlayer',
        // Order: why it was built -> tech stack -> what it does
        summary:
          'Built during the Horizon Tech X internship to implement custom audio controls directly in the browser. Using HTML, CSS, JavaScript, and the HTML Audio API, it supports a dynamic playlist, shuffle with history, repeat modes, a seek bar, volume control, and keyboard shortcuts.',
        tech: ['HTML', 'CSS', 'JavaScript', 'HTML Audio API'],
        liveUrl: 'https://embedded-x.github.io/HorizonTechX_MusicPlayer/',
        githubUrl: 'https://github.com/Embedded-x/HorizonTechX_MusicPlayer',
        screenshot: `${base}images/musicplayer.png`,
        screenshotAlt: 'Browser Music Player interface preview',
        hasRenderColdStart: false,
        note: 'Built during the Horizon Tech X internship. Dark/light theme saved in Local Storage.',
      },
    ],
  },

  experience: {
    id: 'experience',
    label: '03 / Experience',
    heading: 'Experience',
    items: [
      {
        organization: 'FlyRank AI',
        role: 'Frontend-AI Development Intern',
        period: 'Jul 2026 - Aug 2026',
        description:
          'Built and improved web apps with React/Next.js and JavaScript/TypeScript; used Claude Code and Cursor for AI-assisted frontend workflows; completed project-based tasks and capstone work with Git/GitHub.',
      },
      {
        organization: 'Staartl Networks Private Limited (Storywise Academy)',
        role: 'Quiz Quality Analyst Intern',
        period: 'Jun 2026 - Jul 2026',
        description:
          'Created storyboards, educational comics, diagrams and graphs for a digital learning app; reviewed quiz content for clarity, accuracy and consistency with educators.',
      },
      {
        organization: 'Oorja Student Society, JSS ATEN',
        role: 'Member, Event Coordination',
        period: 'Apr 2025 - Present',
        description:
          'Planned and ran technical and cultural events with 100+ student participants, coordinating logistics with faculty.',
      },
    ],
  },

  skills: {
    id: 'skills',
    label: '04 / Skills',
    heading: 'Skills',
    viewModes: {
      grid: 'Grid',
      orbit: 'Orbit',
    },
    groups: [
      {
        id: 'frontend',
        category: 'Frontend',
        span: 'lg:col-span-2',
        items: ['HTML', 'CSS', 'React', 'Vite'],
      },
      {
        id: 'languages',
        category: 'Languages',
        span: 'lg:col-span-1',
        items: ['Python', 'C', 'C++', 'JavaScript'],
      },
      {
        id: 'ai',
        category: 'AI / Generative AI',
        span: 'lg:col-span-1',
        items: ['LLMs', 'Google Gemini API', 'OpenRouter API', 'Prompt Engineering'],
      },
      {
        id: 'backend',
        category: 'Backend & APIs',
        span: 'lg:col-span-1',
        items: ['Node.js', 'Express.js', 'REST APIs', 'Axios'],
      },
      {
        id: 'tools',
        category: 'Tools',
        span: 'lg:col-span-1',
        items: ['Git', 'GitHub', 'VS Code', 'npm', 'Postman'],
      },
      {
        id: 'databases',
        category: 'Databases',
        span: 'lg:col-span-1',
        items: ['MongoDB', 'MySQL'],
      },
      {
        id: 'core',
        category: 'Core',
        span: 'lg:col-span-2',
        items: ['Data Structures & Algorithms', 'Problem Solving'],
      },
    ],
  },

  problemSolving: {
    id: 'problem-solving',
    label: '05 / Problem Solving',
    heading: 'Problem Solving',
    languageNote: 'Primarily solved in C++.',
    ctaLabel: 'View LeetCode Profile',
    liveIndicatorLabel: 'Live',
    snapshotPrefix: 'Updated',
    heatmapTitle: 'Last 6 months activity',
    heatmapLessLabel: 'Less',
    heatmapMoreLabel: 'More',
    statLabels: {
      totalSolved: 'Total Solved',
      split: 'Easy / Medium / Hard',
      activeDays: 'Active Days',
      streak: 'Current Streak',
      daysUnit: 'days',
      language: 'Primary Language',
    },
    difficultyLabels: {
      easy: 'Easy',
      medium: 'Medium',
      hard: 'Hard',
    },
    leetcodeConfig: {
      username: 'Tarun_garg08',
      url: 'https://leetcode.com/u/Tarun_garg08/',
      language: 'C++',
      timeoutMs: 4000,
      apiEndpoints: [
        {
          type: 'alfa',
          url: 'https://alfa-leetcode-api.onrender.com/Tarun_garg08/solved',
        },
        {
          type: 'heroku',
          url: 'https://leetcode-stats-api.herokuapp.com/Tarun_garg08',
        },
      ],
      snapshotUrl: `${base}leetcode.json`,
    },
  },

  certifications: {
    id: 'certifications',
    label: '06 / Credentials & Activities',
    heading: 'Certifications & Activities',
    certificationsTitle: 'Certifications',
    activitiesTitle: 'Activities',
    certifications: [
      {
        title: 'Generative AI Productivity Skills',
        issuer: 'Microsoft',
      },
      {
        title: 'Ultimate Modern Web Development',
        issuer: 'Udemy',
      },
      {
        title: 'Generative AI Mastermind',
        issuer: 'OutSkill',
      },
      {
        title: 'Claude Code 101',
        issuer: 'Anthropic',
      },
    ],
    activities: [
      'Hackathons',
      'Workshops',
      'Inter-college tech events',
      'Industry visit to Microsoft',
    ],
  },

  contact: {
    id: 'contact',
    label: '07 / Contact',
    heading: "Let's build something together",
    statement: 'Looking for software development, full-stack or AI internships.',
    email: 'tarunkumargarg614@gmail.com',
    copyEmailLabel: 'Copy email',
    copiedToastLabel: 'Copied to clipboard',
    emailButtonLabel: 'Open mail client',
    formspreeEndpoint: 'https://formspree.io/f/YOUR_FORM_ID',
    form: {
      heading: 'Send a direct message',
      nameLabel: 'Name',
      namePlaceholder: 'Your name',
      emailLabel: 'Email',
      emailPlaceholder: 'you@company.com',
      messageLabel: 'Message',
      messagePlaceholder: 'Internship role, team details, or message...',
      submitLabel: 'Send Message',
      sendingLabel: 'Sending...',
      successMessage: 'Message sent. Thanks for reaching out.',
      errorFallback:
        'Could not send the message right now. Please email tarunkumargarg614@gmail.com directly.',
      placeholderNotice:
        'Form endpoint is set to a Formspree placeholder. Replace formspreeEndpoint in src/data/portfolio.js to activate live submissions, or use the email button directly.',
      validation: {
        nameRequired: 'Please enter your name.',
        emailRequired: 'Please enter your email address.',
        emailInvalid: 'Please enter a valid email address.',
        messageMinLength: 'Please enter a message (at least 10 characters).',
      },
    },
  },

  footer: {
    builtWith: 'Built with React, Vite and Tailwind',
    deployedLabel: 'Last deployed',
  },
};
