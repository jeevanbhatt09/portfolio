export type SkillCategory =
  | 'Development'
  | 'Design'
  | 'Video and Content'
  | 'Professional';

export interface ProfileData {
  name: string;
  greeting: string;
  tagline: string;
  summary: string;
  bio: string;
  availability: string;
  location: string;
  email: string;
  phone: string;
  photoUrl: string;
  resumeUrl: string;
  resumeFilename: string;
  professionalInterests: string;
  technicalBackground: string;
  creativeInterests: string;
  currentFocus: string;
  personalJourney: string;
  languages: string[];
  updatedAt?: unknown;
}

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  overview: string;
  objectives: string;
  contribution: string;
  challenges: string;
  category: string;
  thumbnailUrl: string;
  galleryUrls: string[];
  techStack: string[];
  features: string[];
  liveUrl: string;
  githubUrl: string;
  featured: boolean;
  displayDate: string;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  icon: string;
  description: string;
  proficiency: string;
  proficiencyLevel?: number;
  experienceYears?: number;
  order: number;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  location: string;
  description: string;
  highlights: string[];
  order: number;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  location: string;
  description: string;
  order: number;
}

export interface ServiceItem {
  id: string;
  title: string;
  icon: string;
  description: string;
  deliverables: string[];
  order: number;
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
  imageUrl: string;
  credentialUrl: string;
  createdAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt?: unknown;
}

export interface SiteSettings {
  siteTitle: string;
  seoDescription: string;
  domain: string;
  heroHeadline: string;
  heroSubheadline: string;
  contactCtaHeading: string;
  contactCtaText: string;
  githubUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  facebookUrl: string;
  whatsappNumber?: string;
  email: string;
  updatedAt?: unknown;
}

export interface ArticleItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  coverImageUrl: string;
  published: boolean;
  displayDate: string;
  readTimeMinutes: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserAccount {
  uid: string;
  email: string;
  displayName?: string;
  role: 'user' | 'admin';
  createdAt?: unknown;
}
