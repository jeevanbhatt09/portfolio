import type {
  ProfileData,
  ProjectItem,
  SkillItem,
  ExperienceItem,
  EducationItem,
  ServiceItem,
  SiteSettings,
  ArticleItem,
} from '../types/portfolio';

// Generated asset paths bundled cleanly for default visual showcase
export const DEFAULT_IMAGES = {
  portrait: '/src/assets/images/jeevan_portrait_1797936200576.jpg',
  novicaLabs: '/src/assets/images/project_novica_labs_1797936200509.jpg',
  novicaAndroid: '/src/assets/images/project_novica_android_1797936201023.jpg',
  novaClips: '/src/assets/images/project_nova_clips_1797936201194.jpg',
  webDev: '/src/assets/images/project_web_dev_1797936201413.jpg',
  designPortfolio: '/src/assets/images/project_design_portfolio_1797936202135.jpg',
};

export const INITIAL_PROFILE: ProfileData = {
  name: 'Jeevan Bhatt',
  greeting: 'HELLO, I AM',
  tagline: 'Creative Thinker. Developer. Educator. Digital Innovator.',
  summary:
    'Building thoughtful web, Android, and visual products.',
  bio: `Hello! I'm Jeevan Bhatt, a creative and technology-driven individual passionate about education, software development, design, and digital innovation.

I enjoy exploring new technologies, solving problems, and transforming ideas into practical digital experiences.

My interests span multiple disciplines, from designing visual identities and editing videos to developing websites, Android applications, and educational platforms.

I believe in continuous learning, experimentation, and building things that create real value.`,
  availability: 'Open to select collaborations & projects',
  location: 'Nepal',
  email: 'bhattjeevan90@gmail.com',
  phone: '',
  // Keep the hero portrait empty until the saved profile photo loads from Firestore.
  photoUrl: '',
  resumeUrl: '',
  resumeFilename: '',
  professionalInterests:
    'Education technology, software product architecture, accessible web platforms, and Android application engineering focused on solving everyday learning and workflow challenges.',
  technicalBackground:
    'Experience across frontend web development with React, TypeScript, and Tailwind CSS, Python scripting, native Android development with Kotlin, cross-platform exploration with Flutter, and cloud backends powered by Firebase.',
  creativeInterests:
    'Visual identity systems, editorial layout design, logo craft, thumbnail psychology, short-form storytelling, and motion-guided video editing.',
  currentFocus:
    'Growing Novica Labs across web and mobile, refining full-stack product engineering practices, and sharing educational digital content through creative media.',
  personalJourney:
    'My path combines scientific curiosity from studying BSc at Trichandra Multiple Campus with hands-on software building, teaching, and visual design. Rather than separating code from craft, I work at their intersection to ship thoughtful digital products.',
  languages: ['English', 'Nepali'],
};

export const INITIAL_SETTINGS: SiteSettings = {
  siteTitle: 'Jeevan Bhatt | Developer, Designer & Digital Creator',
  seoDescription:
    'Creative thinker, developer, educator, and founder of Novica Labs. Explore web development, Android apps, design, and digital content.',
  domain: 'jeevanbhatt.com.np',
  heroHeadline: 'Jeevan Bhatt.',
  heroSubheadline: 'Creative Thinker. Developer. Educator. Digital Innovator.',
  contactCtaHeading: 'Let’s work together.',
  contactCtaText:
    'Open for projects, roles, and collaborations.',
  githubUrl: '',
  linkedinUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
  facebookUrl: '',
  whatsappNumber: '',
  email: 'bhattjeevan90@gmail.com',
};

export const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: 'novica-labs',
    title: 'Novica Labs',
    slug: 'novica-labs',
    shortDescription:
      'An educational and digital innovation initiative focused on building practical learning resources, software tools, and technology-driven experiences.',
    overview:
      'Novica Labs is an independent digital initiative created to unite software development, education, and creative design under one roof—focused on clear learning experiences and practical digital tools.',
    objectives:
      'Build accessible educational platforms and modern digital products that simplify complex topics and empower learners through clean technology.',
    contribution:
      'Founder & CEO leading product vision, interface design, full-stack web architecture, and visual branding.',
    challenges:
      'Balancing clarity, fast performance on modest devices, and scalable content management while maintaining an approachable brand identity.',
    category: 'Web & EdTech',
    thumbnailUrl: DEFAULT_IMAGES.novicaLabs,
    galleryUrls: [DEFAULT_IMAGES.novicaLabs, DEFAULT_IMAGES.webDev],
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Firebase'],
    features: [
      'Modular educational platform structure',
      'Clean dark-first reading and navigation experience',
      'Scalable content publishing workflow',
      'Responsive design across desktop and mobile',
    ],
    liveUrl: '',
    githubUrl: '',
    featured: true,
    displayDate: 'Ongoing',
    order: 1,
  },
  {
    id: 'novica-labs-android',
    title: 'Novica Labs Android Application',
    slug: 'novica-labs-android',
    shortDescription:
      'A mobile companion application designed to bring Novica Labs learning experiences directly to Android devices.',
    overview:
      'Built to give students and users convenient mobile access to educational resources, progress views, and structured content anywhere.',
    objectives:
      'Deliver a lightweight, responsive, and intuitive native Android experience tailored for everyday learners.',
    contribution:
      'End-to-end Android application planning, UI/UX prototyping, Kotlin implementation, and Firebase integration.',
    challenges:
      'Designing compact mobile navigation that stays effortless on smaller screens while keeping cloud synchronization reliable.',
    category: 'Android App',
    thumbnailUrl: DEFAULT_IMAGES.novicaAndroid,
    galleryUrls: [DEFAULT_IMAGES.novicaAndroid],
    techStack: ['Kotlin', 'Android Development', 'Firebase'],
    features: [
      'Mobile-first learning interface',
      'Structured lesson and resource navigation',
      'Cloud-backed content synchronization',
      'Clean distraction-free typography',
    ],
    liveUrl: '',
    githubUrl: '',
    featured: true,
    displayDate: 'In Development',
    order: 2,
  },
  {
    id: 'nova-clips',
    title: 'Nova Clips',
    slug: 'nova-clips',
    shortDescription:
      'A creative video content and short-form storytelling project covering reels, shorts, and visual editing workflows.',
    overview:
      'Nova Clips explores concise visual storytelling through purposeful pacing, clear typography, clean audio mixing, and engaging editing designed for modern short-form platforms.',
    objectives:
      'Transform ideas and educational moments into crisp, high-retention video clips with a cohesive visual style.',
    contribution:
      'Concept development, script structuring, video editing, sound pacing, and thumbnail design.',
    challenges:
      'Capturing attention in the first seconds without sacrificing clarity, honesty, or visual restraint.',
    category: 'Video & Content',
    thumbnailUrl: DEFAULT_IMAGES.novaClips,
    galleryUrls: [DEFAULT_IMAGES.novaClips],
    techStack: ['Video Editing', 'Visual Storytelling', 'Thumbnail Design'],
    features: [
      'Short-form reels and vertical video formatting',
      'Rhythmic cut pacing and audio balancing',
      'Cohesive motion title and caption systems',
      'Custom high-contrast cover thumbnails',
    ],
    liveUrl: '',
    githubUrl: '',
    featured: true,
    displayDate: 'Ongoing',
    order: 3,
  },
  {
    id: 'personal-web-dev',
    title: 'Personal Web Development Projects',
    slug: 'personal-web-development-projects',
    shortDescription:
      'A curated collection of responsive websites, interactive web interfaces, and frontend experiments built with modern web standards.',
    overview:
      'Hands-on exploration across responsive layouts, accessible UI patterns, component architecture, and full-stack web apps built to solve real problems.',
    objectives:
      'Continuously sharpen frontend and full-stack engineering fundamentals through shipped web experiments.',
    contribution:
      'Design, frontend engineering, state architecture, responsive testing, and deployment.',
    challenges:
      'Maintaining crisp typography, smooth motion, and fast load times across mobile, tablet, and desktop viewports.',
    category: 'Web Development',
    thumbnailUrl: DEFAULT_IMAGES.webDev,
    galleryUrls: [DEFAULT_IMAGES.webDev, DEFAULT_IMAGES.novicaLabs],
    techStack: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Git'],
    features: [
      'Responsive multi-device grids',
      'Reusable component systems',
      'Accessible keyboard and focus states',
      'Version-controlled GitHub workflows',
    ],
    liveUrl: '',
    githubUrl: '',
    featured: true,
    displayDate: 'Ongoing',
    order: 4,
  },
  {
    id: 'graphic-design-portfolio',
    title: 'Graphic Design Portfolio',
    slug: 'graphic-design-portfolio',
    shortDescription:
      'Brand identities, logo marks, social media creatives, and visual layouts crafted with minimalist clarity.',
    overview:
      'A visual archive of branding studies, poster layouts, social graphics, and YouTube thumbnails emphasizing hierarchy, contrast, and disciplined spacing.',
    objectives:
      'Communicate ideas visually with clean compositions that remain memorable and easy to scan.',
    contribution:
      'Creative direction, typography pairing, color systems, and digital asset production.',
    challenges:
      'Balancing expressive visual personality with clean legibility across print and small mobile feeds.',
    category: 'Design',
    thumbnailUrl: DEFAULT_IMAGES.designPortfolio,
    galleryUrls: [DEFAULT_IMAGES.designPortfolio],
    techStack: ['UI/UX Design', 'Graphic Design', 'Logo Design', 'Branding'],
    features: [
      'Logo and identity explorations',
      'Social media campaign layouts',
      'High-contrast editorial posters',
      'Cohesive grid and color systems',
    ],
    liveUrl: '',
    githubUrl: '',
    featured: true,
    displayDate: 'Ongoing',
    order: 5,
  },
  {
    id: 'video-editing-portfolio',
    title: 'Video Editing Portfolio',
    slug: 'video-editing-portfolio',
    shortDescription:
      'Long-form edits, reels, educational visuals, and narrative cuts combining clean pacing with thoughtful sound design.',
    overview:
      'A selection of editing work showcasing narrative structure, clean transitions, color consistency, and clear visual communication across reels, shorts, and long-form storytelling.',
    objectives:
      'Deliver polished video edits that respect viewer attention and reinforce the message of every frame.',
    contribution:
      'Offline/online editing, pacing, audio cleanup, captioning, and visual polish.',
    challenges:
      'Keeping edits natural, well-timed, and cohesive without overusing flashy transitions.',
    category: 'Video & Content',
    thumbnailUrl: DEFAULT_IMAGES.novaClips,
    galleryUrls: [DEFAULT_IMAGES.novaClips],
    techStack: ['Video Editing', 'Reels', 'Shorts', 'Content Creation'],
    features: [
      'Clean narrative pacing',
      'Balanced audio and voice clarity',
      'Consistent color grading approach',
      'Multi-format export optimization',
    ],
    liveUrl: '',
    githubUrl: '',
    featured: false,
    displayDate: 'Ongoing',
    order: 6,
  },
];

export const INITIAL_SKILLS: SkillItem[] = [
  // Development
  { id: 'html', name: 'HTML', category: 'Development', icon: 'Code2', description: 'Semantic, accessible document structures built for SEO and clarity.', proficiency: 'Strong', proficiencyLevel: 92, experienceYears: 4, order: 1 },
  { id: 'css', name: 'CSS', category: 'Development', icon: 'Palette', description: 'Responsive layouts, fluid grids, custom properties, and polished typography.', proficiency: 'Strong', proficiencyLevel: 90, experienceYears: 4, order: 2 },
  { id: 'javascript', name: 'JavaScript', category: 'Development', icon: 'FileCode2', description: 'Interactive browser logic, modern ES modules, and async workflows.', proficiency: 'Strong', proficiencyLevel: 85, experienceYears: 3, order: 3 },
  { id: 'python', name: 'Python', category: 'Development', icon: 'Terminal', description: 'Scripting, problem solving, automation, and foundational programming.', proficiency: 'Intermediate', proficiencyLevel: 76, experienceYears: 3, order: 4 },
  { id: 'kotlin', name: 'Kotlin', category: 'Development', icon: 'Smartphone', description: 'Type-safe modern language for building native Android applications.', proficiency: 'Intermediate', proficiencyLevel: 72, experienceYears: 2, order: 5 },
  { id: 'android', name: 'Android Development', category: 'Development', icon: 'Smartphone', description: 'Building structured, mobile-first applications for Android devices.', proficiency: 'Intermediate', proficiencyLevel: 74, experienceYears: 2, order: 6 },
  { id: 'react', name: 'React', category: 'Development', icon: 'Layers', description: 'Component-driven web applications with hooks and modern state management.', proficiency: 'Strong', proficiencyLevel: 84, experienceYears: 2, order: 7 },
  { id: 'flutter', name: 'Flutter', category: 'Development', icon: 'Layout', description: 'Exploring cross-platform mobile UI craftsmanship from a single codebase.', proficiency: 'Exploring', proficiencyLevel: 58, experienceYears: 1, order: 8 },
  { id: 'firebase', name: 'Firebase', category: 'Development', icon: 'Database', description: 'Authentication, Cloud Firestore databases, Storage, and security rules.', proficiency: 'Strong', proficiencyLevel: 82, experienceYears: 2, order: 9 },
  { id: 'git', name: 'Git and GitHub', category: 'Development', icon: 'GitBranch', description: 'Version control, branching discipline, and collaborative code workflows.', proficiency: 'Strong', proficiencyLevel: 86, experienceYears: 3, order: 10 },

  // Design
  { id: 'ui-ux', name: 'UI/UX Design', category: 'Design', icon: 'PenTool', description: 'Clean user flows, wireframes, and interfaces built around usability.', proficiency: 'Strong', proficiencyLevel: 86, experienceYears: 3, order: 11 },
  { id: 'graphic-design', name: 'Graphic Design', category: 'Design', icon: 'Layers', description: 'Structured visual compositions for digital media, print, and education.', proficiency: 'Strong', proficiencyLevel: 90, experienceYears: 4, order: 12 },
  { id: 'logo-design', name: 'Logo Design', category: 'Design', icon: 'Sparkles', description: 'Memorable, scalable brand marks rooted in simplicity and geometry.', proficiency: 'Strong', proficiencyLevel: 85, experienceYears: 3, order: 13 },
  { id: 'branding', name: 'Branding', category: 'Design', icon: 'Compass', description: 'Consistent color palettes, typography pairings, and visual identity systems.', proficiency: 'Intermediate', proficiencyLevel: 78, experienceYears: 2, order: 14 },
  { id: 'social-design', name: 'Social Media Design', category: 'Design', icon: 'Share2', description: 'Scroll-stopping yet cohesive post systems tailored for digital platforms.', proficiency: 'Strong', proficiencyLevel: 88, experienceYears: 4, order: 15 },
  { id: 'thumbnail-design', name: 'Thumbnail Design', category: 'Design', icon: 'Image', description: 'High-contrast video thumbnails engineered for clarity and visual hook.', proficiency: 'Strong', proficiencyLevel: 90, experienceYears: 3, order: 16 },

  // Video and Content
  { id: 'video-editing', name: 'Video Editing', category: 'Video and Content', icon: 'Film', description: 'Story-first timeline cuts, clean transitions, and audio pacing.', proficiency: 'Strong', proficiencyLevel: 88, experienceYears: 4, order: 17 },
  { id: 'reels', name: 'Reels', category: 'Video and Content', icon: 'Clapperboard', description: 'Vertical short-form videos crafted for retention and crisp delivery.', proficiency: 'Strong', proficiencyLevel: 90, experienceYears: 3, order: 18 },
  { id: 'shorts', name: 'Shorts', category: 'Video and Content', icon: 'Play', description: 'Concise educational and creative YouTube Shorts with clean captions.', proficiency: 'Strong', proficiencyLevel: 88, experienceYears: 3, order: 19 },
  { id: 'content-creation', name: 'Content Creation', category: 'Video and Content', icon: 'Mic', description: 'Planning, structuring, and producing value-focused digital content.', proficiency: 'Strong', proficiencyLevel: 84, experienceYears: 3, order: 20 },
  { id: 'visual-storytelling', name: 'Visual Storytelling', category: 'Video and Content', icon: 'Eye', description: 'Communicating ideas clearly through rhythm, framing, and narrative flow.', proficiency: 'Strong', proficiencyLevel: 86, experienceYears: 3, order: 21 },

  // Professional
  { id: 'problem-solving', name: 'Problem Solving', category: 'Professional', icon: 'Lightbulb', description: 'Breaking complex technical and creative challenges into clear steps.', proficiency: 'Core', proficiencyLevel: 92, experienceYears: 4, order: 22 },
  { id: 'teaching', name: 'Teaching', category: 'Professional', icon: 'GraduationCap', description: 'Explaining concepts clearly with patience and practical examples.', proficiency: 'Core', proficiencyLevel: 89, experienceYears: 3, order: 23 },
  { id: 'communication', name: 'Communication', category: 'Professional', icon: 'MessageSquare', description: 'Articulating ideas cleanly across technical, creative, and educational settings.', proficiency: 'Core', proficiencyLevel: 88, experienceYears: 4, order: 24 },
  { id: 'research', name: 'Research', category: 'Professional', icon: 'Search', description: 'Investigating new tools, frameworks, and subject matter systematically.', proficiency: 'Core', proficiencyLevel: 85, experienceYears: 3, order: 25 },
  { id: 'creative-thinking', name: 'Creative Thinking', category: 'Professional', icon: 'Compass', description: 'Connecting design, code, and education to shape original solutions.', proficiency: 'Core', proficiencyLevel: 91, experienceYears: 4, order: 26 },
];

export const INITIAL_EXPERIENCE: ExperienceItem[] = [
  {
    id: 'novica-labs-founder',
    role: 'Founder & CEO',
    organization: 'Novica Labs',
    period: '',
    location: 'Nepal',
    description:
      'Leading the vision, product strategy, design direction, and development of educational and digital innovation initiatives across web and mobile.',
    highlights: [
      'Shaping web and Android product roadmaps',
      'Designing cohesive brand and interface systems',
      'Coordinating content and educational outreach',
    ],
    order: 1,
  },
  {
    id: 'teaching-experience',
    role: 'Educator & Teaching Experience',
    organization: 'Education & Mentorship',
    period: '',
    location: 'Nepal',
    description:
      'Supporting learners by simplifying technical and academic topics through clear explanations, structured lessons, and practical examples.',
    highlights: [
      'Preparing approachable learning explanations',
      'Helping students build problem-solving confidence',
      'Combining visual aids with conceptual clarity',
    ],
    order: 2,
  },
  {
    id: 'software-projects',
    role: 'Independent Developer',
    organization: 'Personal Software Projects',
    period: '',
    location: 'Remote / Nepal',
    description:
      'Designing and building personal web applications, Android experiments, and cloud-backed digital tools to explore modern technologies hands-on.',
    highlights: [
      'React, TypeScript, and modern web architecture',
      'Android application development in Kotlin',
      'Continuous experimentation with UI engineering',
    ],
    order: 3,
  },
  {
    id: 'design-video-projects',
    role: 'Designer & Video Editor',
    organization: 'Graphic Design & Video Editing Projects',
    period: '',
    location: 'Remote / Nepal',
    description:
      'Creating brand assets, social media visuals, thumbnails, and short-form video edits focused on clarity, rhythm, and strong visual hierarchy.',
    highlights: [
      'Visual identity and logo explorations',
      'Reels, Shorts, and narrative video edits',
      'High-clarity thumbnails and digital graphics',
    ],
    order: 4,
  },
];

export const INITIAL_EDUCATION: EducationItem[] = [
  {
    id: 'trichandra-bsc',
    degree: 'BSc (Bachelor of Science)',
    institution: 'Trichandra Multiple Campus',
    period: '',
    location: 'Kathmandu, Nepal',
    description:
      'Undergraduate science studies strengthening analytical reasoning, research habits, and systematic problem solving.',
    order: 1,
  },
  {
    id: 'radiant-higher-secondary',
    degree: 'Higher Secondary Education',
    institution: 'Radiant Secondary School',
    period: '',
    location: 'Nepal',
    description:
      'Foundational higher secondary studies supporting academic discipline and curiosity in science and technology.',
    order: 2,
  },
];

export const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: 'graphic-design',
    title: 'Graphic Design',
    icon: 'Palette',
    description:
      'Clean visual identities, logos, social media graphics, posters, and thumbnails crafted to communicate with clarity and style.',
    deliverables: ['Brand Marks & Logos', 'Social Media Systems', 'Thumbnails & Posters'],
    order: 1,
  },
  {
    id: 'web-development',
    title: 'Web Development',
    icon: 'Globe',
    description:
      'Fast, responsive, accessible websites and modern web applications built with React, TypeScript, and thoughtful architecture.',
    deliverables: ['Portfolio & Brand Sites', 'Web Applications', 'Content Management'],
    order: 2,
  },
  {
    id: 'ui-ux-design',
    title: 'UI/UX Design',
    icon: 'PenTool',
    description:
      'User-centered layouts, interactive flows, and cohesive design systems that balance aesthetics with effortless usability.',
    deliverables: ['Wireframes & Flows', 'High-Fidelity Interfaces', 'Responsive Prototypes'],
    order: 3,
  },
  {
    id: 'video-editing',
    title: 'Video Editing',
    icon: 'Film',
    description:
      'Purposeful editing for YouTube, Reels, Shorts, and educational content with clean pacing, captions, and balanced audio.',
    deliverables: ['Short-Form Reels & Shorts', 'Educational Video Cuts', 'Pacing & Audio Polish'],
    order: 4,
  },
  {
    id: 'android-development',
    title: 'Android Application Development',
    icon: 'Smartphone',
    description:
      'Clean, reliable Android applications built with Kotlin and cloud sync for smooth performance on everyday mobile devices.',
    deliverables: ['Native Android Interfaces', 'Real-Time Data Sync', 'Iterative Release Builds'],
    order: 5,
  },
];

export const INITIAL_ARTICLES: ArticleItem[] = [
  {
    id: 'why-design-and-engineering-belong-together',
    title: 'Why I Combine Software Engineering, Design, and Education',
    slug: 'why-design-and-engineering-belong-together',
    excerpt:
      'Notes on working across web development, Android applications, visual identity, and teaching instead of treating them as separate silos.',
    content: `When you build a product from scratch, the lines between engineering, design, and communication blur quickly. A clean API or fast React interface only works well if people can immediately understand what it does and why it matters.

## Thinking Like an Educator

Teaching pushes you to simplify. Whenever I explain a programming or science concept to students, the goal is to remove unnecessary jargon without losing accuracy. I carry that exact habit into user interfaces: clear hierarchy, calm spacing, and honest copy.

## Why Visual Craft Matters to Engineers

Good visual design is not decoration added at the end. Typography, contrast, and spacing directly reduce cognitive load for readers and users.

- Start with clear structure before reaching for animations
- Use color intentionally so primary actions stand out immediately
- Test every layout on compact mobile screens early

## Bringing It Together in Practice

Whether working on Novica Labs web tools, Kotlin Android apps, or short-form educational edits in Nova Clips, combining these disciplines helps move ideas from concept to shipped work faster and with fewer compromises.

> Build things that are useful, clear to read, and genuinely respectful of the user's attention.`,
    category: 'Engineering & Craft',
    tags: ['Engineering', 'UI/UX', 'Education'],
    coverImageUrl: DEFAULT_IMAGES.webDev,
    published: true,
    displayDate: '',
    readTimeMinutes: 3,
  },
  {
    id: 'structuring-novica-labs-web-and-mobile',
    title: 'Structuring Novica Labs Across Web and Android',
    slug: 'structuring-novica-labs-web-and-mobile',
    excerpt:
      'Practical lessons from planning a consistent design language and synchronized architecture for an educational web platform and Android companion app.',
    content: `Building for both the web and Android at the same time introduces an early architecture question: how do you keep content, accounts, and data synchronized without duplicating every workflow?

## One Source of Truth

Using a shared cloud data model allows web interfaces built in React and TypeScript to consume the exact same structured records as a native Kotlin Android client. Access rules protect writes centrally instead of trusting either client app.

## Keeping Interfaces Familiar

Users should recognize the product immediately when switching from a laptop browser to a phone. Sharing core typography hierarchy, clear status wording, and consistent navigation labels creates continuity while respecting each platform's natural layout.

- Keep data models flat and predictable
- Validate input boundaries carefully before saving changes
- Prioritize fast initial rendering on modest mobile devices

## What Comes Next

As Novica Labs grows, this foundation makes it simpler to ship new learning resources, iterate on feedback, and keep maintenance lightweight.`,
    category: 'Architecture',
    tags: ['Novica Labs', 'Android', 'Architecture'],
    coverImageUrl: DEFAULT_IMAGES.novicaLabs,
    published: true,
    displayDate: '',
    readTimeMinutes: 3,
  },
];
