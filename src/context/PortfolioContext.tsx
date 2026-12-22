import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchAllPublicPortfolio, fetchProfile } from '../firebase/firestore';
import type {
  ProfileData,
  ProjectItem,
  SkillItem,
  ExperienceItem,
  EducationItem,
  ServiceItem,
  AchievementItem,
  SiteSettings,
  ArticleItem,
} from '../types/portfolio';
import {
  INITIAL_PROFILE,
  INITIAL_SETTINGS,
  INITIAL_PROJECTS,
  INITIAL_SKILLS,
  INITIAL_EXPERIENCE,
  INITIAL_EDUCATION,
  INITIAL_SERVICES,
  INITIAL_ARTICLES,
} from '../utils/defaultData';

interface CachedPortfolioPayload {
  profile: ProfileData;
  settings: SiteSettings;
  projects: ProjectItem[];
  skills: SkillItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  services: ServiceItem[];
  achievements: AchievementItem[];
  articles: ArticleItem[];
  cachedAt: number;
}

const CACHE_KEY = 'jeevan_portfolio_cache_v1';

function readCachedPortfolio(): CachedPortfolioPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedPortfolioPayload;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedPortfolio(payload: CachedPortfolioPayload): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

interface PortfolioContextValue {
  profile: ProfileData;
  settings: SiteSettings;
  projects: ProjectItem[];
  skills: SkillItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  services: ServiceItem[];
  achievements: AchievementItem[];
  articles: ArticleItem[];
  loading: boolean;
  isSyncedFromFirestore: boolean;
  refresh: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | undefined>(undefined);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [initialCache] = useState<CachedPortfolioPayload | null>(() => readCachedPortfolio());

  const [profile, setProfile] = useState<ProfileData>(() => initialCache?.profile ?? INITIAL_PROFILE);
  const [settings, setSettings] = useState<SiteSettings>(() => initialCache?.settings ?? INITIAL_SETTINGS);
  const [projects, setProjects] = useState<ProjectItem[]>(() =>
    initialCache?.projects?.length ? initialCache.projects : INITIAL_PROJECTS,
  );
  const [skills, setSkills] = useState<SkillItem[]>(() =>
    initialCache?.skills?.length ? initialCache.skills : INITIAL_SKILLS,
  );
  const [experience, setExperience] = useState<ExperienceItem[]>(() =>
    initialCache?.experience?.length ? initialCache.experience : INITIAL_EXPERIENCE,
  );
  const [education, setEducation] = useState<EducationItem[]>(() =>
    initialCache?.education?.length ? initialCache.education : INITIAL_EDUCATION,
  );
  const [services, setServices] = useState<ServiceItem[]>(() =>
    initialCache?.services?.length ? initialCache.services : INITIAL_SERVICES,
  );
  const [achievements, setAchievements] = useState<AchievementItem[]>(
    () => initialCache?.achievements ?? [],
  );
  const [articles, setArticles] = useState<ArticleItem[]>(() =>
    initialCache?.articles?.length ? initialCache.articles : INITIAL_ARTICLES,
  );
  const [loading, setLoading] = useState(false);
  const [isSyncedFromFirestore, setIsSyncedFromFirestore] = useState(Boolean(initialCache));

  const loadData = useCallback(async () => {
    try {
      // Load the hero profile independently so slower collection queries cannot delay the portrait.
      fetchProfile()
        .then((earlyProfile) => {
          if (earlyProfile) {
            setProfile({ ...INITIAL_PROFILE, ...earlyProfile });
          }
        })
        .catch((error) => {
          console.warn('Could not load the profile independently:', error);
        });

      // Load the remaining portfolio data in parallel.
      const data = await fetchAllPublicPortfolio();
      let synced = false;

      const nextProfile = data.profile ? { ...INITIAL_PROFILE, ...data.profile } : INITIAL_PROFILE;
      if (data.profile) synced = true;

      const nextSettings = data.settings ? { ...INITIAL_SETTINGS, ...data.settings } : INITIAL_SETTINGS;
      if (data.settings) synced = true;

      const nextProjects = data.projects.length > 0 ? data.projects : INITIAL_PROJECTS;
      if (data.projects.length > 0) synced = true;

      const nextSkills = data.skills.length > 0 ? data.skills : INITIAL_SKILLS;
      if (data.skills.length > 0) synced = true;

      const nextExperience = data.experience.length > 0 ? data.experience : INITIAL_EXPERIENCE;
      if (data.experience.length > 0) synced = true;

      const nextEducation = data.education.length > 0 ? data.education : INITIAL_EDUCATION;
      if (data.education.length > 0) synced = true;

      const nextServices = data.services.length > 0 ? data.services : INITIAL_SERVICES;
      if (data.services.length > 0) synced = true;

      const nextAchievements = data.achievements;
      // Keep code-shipped starter articles available alongside articles managed in the CMS.
      // Prefer Firestore records when an article ID exists in both sources.
      const firestoreArticleIds = new Set(data.articles.map((article) => article.id));
      const starterArticles = INITIAL_ARTICLES.filter((article) => !firestoreArticleIds.has(article.id));
      const nextArticles = [...data.articles, ...starterArticles];
      if (data.articles.length > 0) synced = true;

      setProfile(nextProfile);
      setSettings(nextSettings);
      setProjects(nextProjects);
      setSkills(nextSkills);
      setExperience(nextExperience);
      setEducation(nextEducation);
      setServices(nextServices);
      setAchievements(nextAchievements);
      setArticles(nextArticles);
      setIsSyncedFromFirestore(synced);

      if (synced) {
        writeCachedPortfolio({
          profile: nextProfile,
          settings: nextSettings,
          projects: nextProjects,
          skills: nextSkills,
          experience: nextExperience,
          education: nextEducation,
          services: nextServices,
          achievements: nextAchievements,
          articles: nextArticles,
          cachedAt: Date.now(),
        });
      }
    } catch (error) {
      console.warn('Using cached portfolio content while Firestore loads:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <PortfolioContext.Provider
      value={{
        profile,
        settings,
        projects,
        skills,
        experience,
        education,
        services,
        achievements,
        articles,
        loading,
        isSyncedFromFirestore,
        refresh: loadData,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
}
