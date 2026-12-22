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
    id: 'web-development-roadmap-2027',
    title: 'How to Start Web Development in 2027: A Beginner\'s Roadmap',
    slug: 'web-development-roadmap-2027',
    excerpt: 'A practical learning path for beginners: understand the web, build strong HTML, CSS and JavaScript foundations, then learn modern tools by creating real projects.',
    content: `Web development can feel overwhelming at first. There are dozens of languages, frameworks, libraries, and tools competing for your attention. The most effective way to begin is to learn the foundations in the right order and use each new concept to build something small.

This roadmap is designed for beginners who want practical skills rather than a collection of disconnected tutorials.

## 1. Understand how the web works

Start with the basic relationship between a browser, a website, and a server. Learn what a URL is, how a browser requests a page, and why HTML, CSS, and JavaScript have different responsibilities. You do not need to understand every networking detail before writing your first page, but a simple mental model will make later topics easier.

## 2. Learn HTML for structure

HTML describes the meaning and structure of a page. Practice headings, paragraphs, links, images, lists, forms, buttons, and semantic elements such as header, nav, main, section, and footer. Use elements according to their purpose instead of choosing them only for their default appearance.

Build a personal profile page with a clear heading, a short introduction, a list of interests, and a contact form. Make sure every image has useful alternative text and every form control has a label.

## 3. Learn CSS for layout and presentation

Next, learn selectors, the box model, typography, color, spacing, borders, and responsive design. Focus on Flexbox and CSS Grid because they solve many everyday layout problems. Practice making the same page work on a narrow phone screen and a wide desktop display.

A useful exercise is to recreate a simple landing page from a screenshot. Pay attention to spacing and hierarchy before adding decorative effects.

## 4. Learn JavaScript by making pages interactive

JavaScript adds behavior. Learn variables, data types, conditions, loops, functions, arrays, objects, events, and basic DOM interaction. Then explore asynchronous JavaScript, promises, fetch, and modules.

Build a calculator, a searchable list, and a small quiz. These projects teach you how to handle user input, update the interface, and organize logic.

## 5. Add Git and a modern framework

Learn Git basics early: commits, branches, and pushing code to a remote repository. GitHub gives you a place to back up projects and share your work.

Once you are comfortable with JavaScript, explore a component-based framework such as React. Learn components, props, state, effects, routing, and how to organize a project. A framework is useful because it helps structure larger interfaces; it is not a replacement for understanding HTML, CSS, and JavaScript.

## 6. Build projects that demonstrate your skills

Create a portfolio, a task manager, a searchable resource directory, or a simple dashboard. Give each project a clear purpose. Make it responsive, accessible, and easy to use. Add a README explaining what it does, the tools used, and how someone can run it.

## 7. Learn deployment and continuous improvement

Publish a finished project using a hosting platform, connect a custom domain if needed, and test the live version on different devices. Learn to read browser errors and check page performance. Improve projects based on actual problems rather than endlessly changing tools.

## A realistic learning routine

A consistent routine is more valuable than rushing through a long list of technologies. Spend part of each session learning a concept, then spend more time applying it. Keep notes about errors you solve and revisit projects after a few weeks to improve their structure.

> Learn the fundamentals, build small things, and let real projects guide what you study next.

Web development is a practice. You do not need to master every framework before you can create something useful. Start with one page, finish it, and keep building.`,
    category: 'Web Development',
    tags: ["Web Development","HTML","CSS","JavaScript","React","Beginner Roadmap"],
    coverImageUrl: '/blog-thumbnails/web-development-2027.svg',
    published: true,
    displayDate: 'December 22, 2026',
    readTimeMinutes: 6,
  },
  {
    id: 'android-kotlin-practical-introduction',
    title: 'Android App Development with Kotlin: A Practical Introduction',
    slug: 'android-app-development-kotlin',
    excerpt: 'Understand the core pieces of native Android development with Kotlin, from project structure and interface design to app state, data, testing, and release.',
    content: `Android development becomes easier to understand when you treat an app as a set of connected responsibilities: presenting information, responding to user actions, managing state, and working with data. Kotlin is a modern language for Android development, and its concise syntax helps make these responsibilities easier to express.

This introduction outlines a sensible path for someone beginning native Android development.

## Start with Kotlin fundamentals

Before building a complete app, become comfortable with variables, functions, classes, null safety, collections, and basic object-oriented concepts. Practice reading and writing small functions. Kotlin's type system helps catch many mistakes early, so learn to understand compiler messages instead of working around them blindly.

## Understand an Android project

An Android project contains source code, resources, build configuration, and application metadata. Learn what the app module does, where Kotlin files live, how resources are organized, and how Gradle builds the application. Knowing where things belong makes debugging and maintenance much easier.

## Design the user experience before adding features

Sketch the main screens and the path a person takes through the app. Identify the primary action on each screen and keep navigation predictable. Use consistent spacing, readable text, clear loading states, and useful empty states. Test layouts on smaller screens as well as larger devices.

A polished interface is not only about colors and animations. It should help people understand where they are, what they can do, and what happened after they tapped a control.

## Separate interface, state, and data

Avoid putting every responsibility into one large screen file. Keep data models, user-interface components, and data access code organized. A predictable architecture makes it easier to test individual parts and change one feature without breaking unrelated screens.

For example, a learning app might have a course model, a repository that loads course information, and a screen that displays the available courses. The screen should focus on presenting state and handling user interaction rather than containing every database detail.

## Work with local and cloud data carefully

Some information belongs on the device, while other information needs to synchronize across devices. Decide which data should be available offline and what should require a network connection. Always handle slow connections, empty responses, and failed requests with clear user feedback.

When using a backend such as Firebase, configure authentication and database access rules deliberately. Never rely on hiding a button in the app as a security boundary; access control must be enforced by the backend.

## Test on real devices and prepare for release

Use an emulator for quick checks, but test important flows on a physical device too. Check navigation, rotation behavior where relevant, network failure states, and different screen sizes. Review permissions and remove anything the app does not need.

Before sharing a release, create a signed build, keep signing credentials private, and test the exact release artifact. Write concise release notes so users understand what changed.

## A first project idea

Build a simple notes app. Let users create, edit, search, and delete notes. Start with local data, then add sign-in and synchronization only after the basic experience works reliably. This project introduces forms, lists, state, persistence, and error handling without requiring a complicated feature set.

> A small app that works reliably is a better learning milestone than a large app full of unfinished features.

Keep the scope manageable, understand each layer, and improve the app in deliberate steps. Those habits matter more than choosing the newest library.`,
    category: 'Android Development',
    tags: ["Android","Kotlin","Mobile Development","Firebase","App Architecture"],
    coverImageUrl: '/blog-thumbnails/android-kotlin.svg',
    published: true,
    displayDate: 'December 22, 2026',
    readTimeMinutes: 6,
  },
  {
    id: 'ui-ux-principles-digital-products',
    title: 'UI/UX Design Principles for Building Better Digital Products',
    slug: 'ui-ux-design-principles',
    excerpt: 'A practical guide to visual hierarchy, consistency, feedback, accessibility, responsive layouts, and usability testing for websites and apps.',
    content: `A digital product can contain powerful features and still feel difficult to use. People need to understand the interface, recognize available actions, and receive clear feedback. User interface (UI) design shapes what people see and interact with; user experience (UX) design considers the complete journey and whether the product helps them achieve their goals.

Good design is not decoration added after development. It is part of how a product communicates.

## 1. Start with the user's task

Before choosing colors or components, identify who the product serves and what they are trying to accomplish. Write down the main task in one sentence. Then map the steps required to complete it. Remove unnecessary steps and make important actions easy to find.

For a student dashboard, the main task might be finding the next lesson. The interface should make course progress, the next lesson, and relevant resources easy to scan.

## 2. Establish visual hierarchy

Visual hierarchy guides attention. Use size, weight, spacing, alignment, and contrast to show which information matters most. A page title should be distinguishable from a section heading, and a primary action should not compete with several equally prominent buttons.

Avoid making every element bold or brightly colored. If everything demands attention, nothing does.

## 3. Use consistency to reduce learning effort

Keep similar controls visually and behaviorally consistent. Buttons that perform the same kind of action should look related. Navigation should remain predictable, and terminology should not change from screen to screen without a reason.

Consistency does not mean every screen must look identical. It means users can transfer what they have learned from one part of the product to another.

## 4. Provide clear feedback

Every meaningful interaction should produce a visible response. Show when a form is submitting, confirm when an action succeeds, and explain what to do when something fails. Empty states should guide the next step rather than leaving a blank area.

For example, after a user saves a profile, display a clear confirmation. If the save fails because the connection is unavailable, preserve their input and explain the problem in plain language.

## 5. Design for accessibility

Use readable contrast, sensible text sizes, descriptive labels, keyboard-accessible controls, and meaningful alternative text for informative images. Do not communicate status through color alone. Consider users who navigate with a keyboard or assistive technology.

Accessibility improves the experience for a wide range of people and often makes interfaces clearer for everyone.

## 6. Make layouts responsive

A responsive interface adapts to the available space rather than simply shrinking a desktop layout. Prioritize content, allow navigation to adapt, and make touch targets comfortable. Test at narrow widths and check for horizontal scrolling, clipped text, and controls that are difficult to reach.

## 7. Test with real tasks

Ask someone unfamiliar with the design to complete a realistic task while you observe. Avoid explaining where to click. Notice hesitation, repeated taps, and places where the person misunderstands the interface. These observations are more useful than asking only whether they like the colors.

You do not need a large research budget to learn from a few focused usability sessions. Record the problems, fix the most important ones, and test again.

## A practical design checklist

- Is the main purpose of the screen immediately clear?
- Can users identify the primary action?
- Are labels and messages specific and understandable?
- Does the interface work with keyboard navigation?
- Does the layout remain usable on a phone?
- Are loading, success, error, and empty states designed?

> Good UI helps people see what to do. Good UX makes completing that task feel understandable and dependable.

Treat design as an ongoing process of observation and refinement. The strongest interface is not necessarily the most complicated one; it is the one that helps people complete their work with confidence.`,
    category: 'UI/UX Design',
    tags: ["UI Design","UX Design","Accessibility","Responsive Design","Product Design"],
    coverImageUrl: '/blog-thumbnails/ui-ux-design.svg',
    published: true,
    displayDate: 'December 22, 2026',
    readTimeMinutes: 6,
  },
  {
    id: 'ai-transforming-education-student-learning',
    title: 'How AI Is Transforming Education and Student Learning',
    slug: 'ai-in-education-student-learning',
    excerpt: 'Explore practical ways AI can support explanations, practice, feedback, accessibility, and teacher workflows—along with the limits students should understand.',
    content: `Artificial intelligence is becoming part of everyday learning tools. Students can use AI-powered systems to explore unfamiliar topics, generate practice questions, receive explanations, and organize study material. Teachers can use similar tools to prepare examples, adapt resources, and reduce repetitive work.

The important question is not whether AI should replace learning. It is how these tools can support learning while keeping understanding, judgment, and human guidance at the center.

## Personal explanations and learning support

A student may understand a topic after seeing it explained in a different way. An AI assistant can restate a concept, provide an analogy, or break a complex process into smaller steps. Students should still compare explanations with trusted textbooks, course materials, and teacher guidance, especially when accuracy matters.

## More opportunities for practice

Practice questions help learners check what they understand. AI tools can generate additional examples, vary the difficulty, and explain why an answer is correct. This is most useful when students attempt the problem first and use feedback to identify gaps, rather than simply copying an answer.

## Feedback and revision

AI can help students review the structure of an essay, identify unclear sentences, or spot steps missing from a solution. Feedback should be treated as a suggestion, not an unquestionable judgment. Students need to decide whether the advice is correct and whether it matches the assignment requirements.

## Support for teachers

Educators can use AI to brainstorm lesson outlines, create alternative examples, draft practice activities, or adapt explanations for different levels. The teacher remains responsible for checking the material, aligning it with the curriculum, and understanding the needs of the class.

## Limitations students should understand

AI systems can produce confident but incorrect information. They may misunderstand a question, use outdated details, or invent references. They may also reflect bias in their training data. Do not share private personal information, school records, passwords, or confidential documents with tools unless you understand how the service handles that data and have permission to use it.

For important academic work, verify claims using reliable sources. Follow your institution's rules about AI assistance and clearly distinguish your own work from generated suggestions.

## A balanced study workflow

1. Read the topic from your class notes or textbook.
2. Attempt the questions independently.
3. Ask an AI tool to explain a confusing step or provide a new example.
4. Verify the explanation against a trusted learning resource.
5. Solve a fresh question without assistance to check whether you learned the concept.

This approach keeps the student actively involved. The goal is not to make the tool do the thinking; it is to use the tool to make practice and feedback more accessible.

> AI is most useful in education when it strengthens curiosity, practice, and understanding—not when it replaces them.

The future of education will involve a combination of thoughtful technology, capable teachers, reliable learning resources, and students who know how to question the information they receive.`,
    category: 'AI & Education',
    tags: ["Artificial Intelligence","Education Technology","Student Learning","AI Literacy"],
    coverImageUrl: '/blog-thumbnails/ai-education.svg',
    published: true,
    displayDate: 'December 22, 2026',
    readTimeMinutes: 6,
  },
  {
    id: 'building-novica-labs-edtech-startup-lessons',
    title: 'Building Novica Labs: Lessons from Creating an Education Technology Startup',
    slug: 'building-novica-labs-edtech-startup-lessons',
    excerpt: 'Reflections on building an education-focused digital initiative: understanding student needs, connecting web and mobile, creating useful content, and iterating responsibly.',
    content: `Novica Labs began with a straightforward idea: make learning resources and digital tools easier for students to access. Turning that idea into a working education technology initiative involves much more than choosing a name or building an attractive interface. It requires understanding learners, organizing content, making practical product decisions, and improving the experience over time.

These are some of the lessons that shape the work.

## Start with a real learning problem

A useful education product begins with a specific problem. Students may struggle to find organized notes, practice questions, or a clear path through a subject. Before building a feature, ask who needs it, when they need it, and what they currently do instead.

Talking with learners and observing how they use existing resources can reveal problems that are easy to miss when planning from a desk.

## Make content as important as the interface

A clean design cannot compensate for confusing or inaccurate learning material. Educational content needs a clear structure, consistent terminology, readable formatting, and careful review. Practice questions should match the intended level and explain the reasoning behind answers where appropriate.

Content organization also matters. Categories, search, filters, and clear course descriptions help learners find the right material without wasting time.

## Build for both web and mobile realities

Students may use different devices and network conditions. A responsive website should remain usable on a small screen, while a mobile app should make common learning tasks straightforward. Shared backend data can help keep information consistent across platforms, but each interface should still respect the conventions of its device.

Performance is a product feature. Optimize images, avoid unnecessary loading, and make important content available quickly. A feature that works only on a fast connection is not equally accessible to every learner.

## Treat trust and reliability as core features

When a product handles accounts, progress, or personal information, security and privacy need deliberate attention. Use backend access rules, protect administrative actions, collect only necessary information, and explain important user-facing behavior clearly.

Reliability also includes honest communication. If a resource is unavailable or a feature is still being developed, say so rather than implying that it is ready.

## Learn from small releases

It is tempting to build a large platform before showing it to anyone. A better approach is to release a focused set of useful features, gather feedback, and improve the parts people actually use. Keep a record of reported issues and prioritize fixes that affect access, correctness, and everyday tasks.

## Keep the mission practical

Education technology should support teachers and students, not add complexity for its own sake. Every new feature should have a clear reason to exist. Sometimes the best improvement is better search, clearer explanations, faster loading, or a simpler sign-in flow.

## What comes next

The work at Novica Labs continues through iteration: improving learning experiences, refining web and Android products, and listening to the needs of students. The long-term goal is to build tools that are dependable, understandable, and genuinely useful.

> Build around the learner's real needs, measure the value of each feature, and improve through feedback.

Creating an education technology product is a continuous process. The strongest foundation is not a long feature list; it is a clear purpose supported by thoughtful content, reliable engineering, and respect for the people using it.`,
    category: 'Entrepreneurship & EdTech',
    tags: ["Novica Labs","EdTech","Startup Lessons","Product Development","Education"],
    coverImageUrl: '/blog-thumbnails/personal-journey-edtech.svg',
    published: true,
    displayDate: 'December 22, 2026',
    readTimeMinutes: 6,
  },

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
