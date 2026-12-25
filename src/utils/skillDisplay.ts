import type { SkillItem } from '../types/portfolio';
import { INITIAL_SKILLS } from './defaultData';

const LEGACY_GRANULAR_IDS = new Set([
  'html',
  'css',
  'javascript',
  'python',
  'kotlin',
  'android',
  'react',
  'flutter',
  'firebase',
  'git',
  'ui-ux',
  'graphic-design',
  'logo-design',
  'branding',
  'social-design',
  'thumbnail-design',
  'video-editing',
  'reels',
  'shorts',
  'content-creation',
  'visual-storytelling',
  'problem-solving',
  'teaching',
  'communication',
  'research',
  'creative-thinking',
]);

const GRANULAR_TRIGGER_IDS = new Set(['html', 'css', 'javascript', 'python', 'kotlin', 'git']);

/**
 * Returns concise, discipline-level skills for public display.
 * If live Firestore still contains the old 26 granular default entries (HTML, CSS, etc.),
 * maps them to the streamlined high-level disciplines while preserving any custom skills added via CMS.
 */
export function getDisplaySkills(skills: SkillItem[]): SkillItem[] {
  const triggerMatches = skills.filter((s) => GRANULAR_TRIGGER_IDS.has(s.id.toLowerCase())).length;
  if (triggerMatches >= 3) {
    const customSkills = skills.filter((s) => !LEGACY_GRANULAR_IDS.has(s.id.toLowerCase()));
    const combined = [...INITIAL_SKILLS, ...customSkills];
    const seen = new Set<string>();
    return combined.filter((item) => {
      const key = item.name.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  return skills;
}
