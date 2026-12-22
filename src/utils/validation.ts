import { z } from 'zod';
export { MEDIA_SCHEME, isMediaRef, sanitizeUrl, buildWhatsAppUrl } from './urlHelpers';

export function estimateReadTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);
}

export function formatFirestoreDate(value: unknown): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    const date = (value as { toDate: () => Date }).toDate();
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  if (value instanceof Date) {
    return value.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  return '';
}

export const contactFormSchema = z.object({
  name: z.string().trim().min(1, 'Please enter your name.').max(100, 'Name must be 100 characters or fewer.'),
  email: z
    .string()
    .trim()
    .min(3, 'Please enter your email address.')
    .max(160, 'Email must be 160 characters or fewer.')
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address.'),
  subject: z.string().trim().min(1, 'Please enter a subject.').max(180, 'Subject must be 180 characters or fewer.'),
  message: z
    .string()
    .trim()
    .min(5, 'Message must be at least 5 characters.')
    .max(4000, 'Message must be 4000 characters or fewer.'),
});

export const profileSchema = z.object({
  name: z.string().trim().min(1).max(100),
  greeting: z.string().trim().max(60),
  tagline: z.string().trim().max(180),
  summary: z.string().trim().max(600),
  bio: z.string().trim().max(4000),
  availability: z.string().trim().max(80),
  location: z.string().trim().max(120),
  email: z.string().trim().max(160),
  phone: z.string().trim().max(40),
  photoUrl: z.string().trim().max(1000),
  resumeUrl: z.string().trim().max(1000),
  resumeFilename: z.string().trim().max(200),
  professionalInterests: z.string().trim().max(1500),
  technicalBackground: z.string().trim().max(1500),
  creativeInterests: z.string().trim().max(1500),
  currentFocus: z.string().trim().max(1500),
  personalJourney: z.string().trim().max(2000),
  languages: z.array(z.string().trim().min(1).max(60)).max(10),
});

export const projectSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  slug: z
    .string()
    .trim()
    .min(1, 'Slug is required')
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens.'),
  shortDescription: z.string().trim().min(1, 'Short description is required').max(400),
  overview: z.string().trim().max(3000),
  objectives: z.string().trim().max(2000),
  contribution: z.string().trim().max(2000),
  challenges: z.string().trim().max(2000),
  category: z.string().trim().min(1).max(60),
  thumbnailUrl: z.string().trim().max(1000),
  galleryUrls: z.array(z.string().trim().min(1).max(1000)).max(12),
  techStack: z.array(z.string().trim().min(1).max(60)).max(20),
  features: z.array(z.string().trim().min(1).max(200)).max(15),
  liveUrl: z.string().trim().max(500),
  githubUrl: z.string().trim().max(500),
  featured: z.boolean(),
  displayDate: z.string().trim().max(40),
  order: z.number().finite(),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.enum(['Development', 'Design', 'Video and Content', 'Professional']),
  icon: z.string().trim().max(50),
  description: z.string().trim().min(1).max(300),
  proficiency: z.string().trim().max(40),
  proficiencyLevel: z.number().finite().min(0).max(100).optional(),
  experienceYears: z.number().finite().min(0).max(30).optional(),
  order: z.number().finite(),
});

export const experienceSchema = z.object({
  role: z.string().trim().min(1).max(120),
  organization: z.string().trim().min(1).max(120),
  period: z.string().trim().max(80),
  location: z.string().trim().max(100),
  description: z.string().trim().min(1).max(1500),
  highlights: z.array(z.string().trim().min(1).max(200)).max(10),
  order: z.number().finite(),
});

export const educationSchema = z.object({
  degree: z.string().trim().min(1).max(140),
  institution: z.string().trim().min(1).max(160),
  period: z.string().trim().max(80),
  location: z.string().trim().max(100),
  description: z.string().trim().max(1000),
  order: z.number().finite(),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(1).max(100),
  icon: z.string().trim().max(50),
  description: z.string().trim().min(1).max(800),
  deliverables: z.array(z.string().trim().min(1).max(140)).max(8),
  order: z.number().finite(),
});

export const achievementSchema = z.object({
  title: z.string().trim().min(1).max(140),
  issuer: z.string().trim().min(1).max(140),
  date: z.string().trim().max(60),
  description: z.string().trim().max(1000),
  imageUrl: z.string().trim().max(1000),
  credentialUrl: z.string().trim().max(500),
});

export const settingsSchema = z.object({
  siteTitle: z.string().trim().max(120),
  seoDescription: z.string().trim().max(300),
  domain: z.string().trim().max(120),
  heroHeadline: z.string().trim().max(120),
  heroSubheadline: z.string().trim().max(240),
  contactCtaHeading: z.string().trim().max(140),
  contactCtaText: z.string().trim().max(400),
  githubUrl: z.string().trim().max(400),
  linkedinUrl: z.string().trim().max(400),
  instagramUrl: z.string().trim().max(400),
  youtubeUrl: z.string().trim().max(400),
  facebookUrl: z.string().trim().max(400),
  whatsappNumber: z.string().trim().max(40).optional(),
  email: z.string().trim().max(160),
});

export const articleSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(160),
  slug: z
    .string()
    .trim()
    .min(1, 'Slug is required')
    .max(140)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens.'),
  excerpt: z.string().trim().min(1, 'Excerpt is required').max(500),
  content: z.string().trim().min(1, 'Article content is required').max(30000),
  category: z.string().trim().min(1, 'Category is required').max(60),
  tags: z.array(z.string().trim().min(1).max(40)).max(10),
  coverImageUrl: z.string().trim().max(1000),
  published: z.boolean(),
  displayDate: z.string().trim().max(40),
  readTimeMinutes: z.number().finite().min(1).max(120),
});
