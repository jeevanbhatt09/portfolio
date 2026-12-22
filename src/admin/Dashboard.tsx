import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  FolderKanban,
  Wrench,
  Briefcase,
  GraduationCap,
  Layers,
  Award,
  Mail,
  Settings,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  Database,
  Loader2,
  Sun,
  Moon,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePortfolio } from '../context/PortfolioContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { fetchMessages, seedInitialContentToFirestore } from '../firebase/firestore';
import { useSEO } from '../hooks/useSEO';
import { ProfileManager } from './ProfileManager';
import { ProjectManager } from './ProjectManager';
import { SkillManager } from './SkillManager';
import { ExperienceManager } from './ExperienceManager';
import { EducationManager } from './EducationManager';
import { ServiceManager } from './ServiceManager';
import { AchievementManager } from './AchievementManager';
import { MessageManager } from './MessageManager';
import { SettingsManager } from './SettingsManager';
import { BlogManager } from './BlogManager';

type TabKey =
  | 'overview'
  | 'profile'
  | 'projects'
  | 'blog'
  | 'skills'
  | 'experience'
  | 'education'
  | 'services'
  | 'achievements'
  | 'messages'
  | 'settings';

const NAV_ITEMS: { key: TabKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'projects', label: 'Projects', icon: FolderKanban },
  { key: 'blog', label: 'Blog & Articles', icon: BookOpen },
  { key: 'skills', label: 'Skills', icon: Wrench },
  { key: 'experience', label: 'Experience', icon: Briefcase },
  { key: 'education', label: 'Education', icon: GraduationCap },
  { key: 'services', label: 'Services', icon: Layers },
  { key: 'achievements', label: 'Achievements', icon: Award },
  { key: 'messages', label: 'Messages', icon: Mail },
  { key: 'settings', label: 'Website Settings', icon: Settings },
];

export function Dashboard() {
  useSEO({ title: 'Admin Dashboard', noIndex: true });

  const { user, logOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const {
    profile,
    projects,
    skills,
    experience,
    education,
    services,
    achievements,
    articles,
    isSyncedFromFirestore,
    refresh,
  } = usePortfolio();

  const [tab, setTab] = useState<TabKey>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [totalMessages, setTotalMessages] = useState(0);
  const [seeding, setSeeding] = useState(false);

  const loadMsgCounts = useCallback(async () => {
    try {
      const msgs = await fetchMessages();
      setTotalMessages(msgs.length);
      setUnreadMessages(msgs.filter((m) => !m.isRead).length);
    } catch {
      // Ignore if rules block or empty
    }
  }, []);

  useEffect(() => {
    loadMsgCounts();
  }, [loadMsgCounts]);

  const handleSignOut = async () => {
    await logOut();
    navigate('/', { replace: true });
  };

  const handleSeedContent = async () => {
    if (
      !window.confirm(
        'Save the starter profile, projects, skills, experience, education, services, and settings to Cloud Firestore?',
      )
    ) {
      return;
    }
    setSeeding(true);
    try {
      await seedInitialContentToFirestore();
      await refresh();
      showToast('Starter content saved to Firestore. You can now edit every entry.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Could not initialize content in Firestore.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const realStats = [
    { label: 'Projects', count: projects.length, target: 'projects' as TabKey },
    { label: 'Published Articles', count: articles.filter((a) => a.published).length, target: 'blog' as TabKey },
    { label: 'Skills', count: skills.length, target: 'skills' as TabKey },
    { label: 'Experience Entries', count: experience.length, target: 'experience' as TabKey },
    { label: 'Education Entries', count: education.length, target: 'education' as TabKey },
    { label: 'Services', count: services.length, target: 'services' as TabKey },
    { label: 'Certificates', count: achievements.length, target: 'achievements' as TabKey },
    { label: 'Unread Messages', count: unreadMessages, target: 'messages' as TabKey },
  ];

  const renderContent = () => {
    switch (tab) {
      case 'profile':
        return <ProfileManager />;
      case 'projects':
        return <ProjectManager />;
      case 'blog':
        return <BlogManager />;
      case 'skills':
        return <SkillManager />;
      case 'experience':
        return <ExperienceManager />;
      case 'education':
        return <EducationManager />;
      case 'services':
        return <ServiceManager />;
      case 'achievements':
        return <AchievementManager />;
      case 'messages':
        return (
          <MessageManager
            onCountChange={(unread, total) => {
              setUnreadMessages(unread);
              setTotalMessages(total);
            }}
          />
        );
      case 'settings':
        return <SettingsManager />;
      default:
        return (
          <div className="space-y-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                  Welcome back, {profile.name.split(' ')[0]}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Signed in as {user?.email} · Live counts from your portfolio records.
                </p>
              </div>
              <Link
                to="/"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-hairline bg-card px-4 text-sm font-medium text-ink hover:border-[#FFC928]"
              >
                View Live Site
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {!isSyncedFromFirestore && (
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#FFC928]/50 bg-card p-6 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <Database className="mt-0.5 h-5 w-5 shrink-0 text-accent-brand" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-base font-bold text-ink">
                      Initialize Cloud Firestore Content
                    </h3>
                    <p className="mt-1 text-sm text-muted">
                      Your database has no saved portfolio documents yet. Save the current starter
                      content once so every page is persisted in Firestore.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSeedContent}
                  disabled={seeding}
                  className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg bg-[#FFC928] px-5 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#f0b917] disabled:opacity-60"
                >
                  {seeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
                  Save Starter Content
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {realStats.map((stat) => (
                <button
                  key={stat.label}
                  type="button"
                  onClick={() => setTab(stat.target)}
                  className="rounded-2xl border border-hairline bg-card p-5 text-left transition-colors hover:border-[#FFC928]/60"
                >
                  <p className="text-xs font-medium text-muted">{stat.label}</p>
                  <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
                    {stat.count}
                  </p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-hairline bg-card p-6">
                <h3 className="font-display text-base font-bold text-ink">Quick Actions</h3>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setTab('projects')}
                    className="rounded-lg bg-[#FFC928] px-4 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#f0b917]"
                  >
                    Manage Projects
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('blog')}
                    className="rounded-lg border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-[#FFC928]"
                  >
                    Write Article
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('messages')}
                    className="rounded-lg border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-[#FFC928]"
                  >
                    Read Messages
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('settings')}
                    className="rounded-lg border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-[#FFC928]"
                  >
                    WhatsApp &amp; SEO
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-hairline bg-card p-6">
                <h3 className="font-display text-base font-bold text-ink">Content Checklist</h3>
                <ul className="mt-4 space-y-2 text-sm text-muted">
                  <li>
                    Messages:{' '}
                    <span className="font-medium text-ink tabular-nums">
                      {totalMessages} total ({unreadMessages} unread)
                    </span>
                  </li>
                  <li>
                    Certificates:{' '}
                    <span className="font-medium text-ink tabular-nums">
                      {achievements.length > 0 ? `${achievements.length} published` : 'None uploaded yet'}
                    </span>
                  </li>
                  <li>
                    Firestore sync:{' '}
                    <span className="font-medium text-ink">
                      {isSyncedFromFirestore ? 'Active' : 'Ready to initialize'}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-hairline bg-surface lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-hairline px-5">
          <Link to="/" className="font-display text-base font-bold tracking-tight text-ink">
            {profile.name}
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-lg p-1.5 text-muted hover:bg-card hover:text-ink"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin navigation">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`flex min-h-[42px] w-full items-center justify-between rounded-lg px-3.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#FFC928] text-[#0B0D10]'
                    : 'text-muted hover:bg-card hover:text-ink'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </span>
                {key === 'messages' && unreadMessages > 0 && (
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      active ? 'text-[#0B0D10]' : 'text-accent-brand'
                    }`}
                  >
                    {unreadMessages}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-hairline p-3">
          <button
            type="button"
            onClick={handleSignOut}
            className="flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3.5 text-sm font-medium text-muted transition-colors hover:bg-rose-500/10 hover:text-rose-500"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-black/60" aria-hidden="true" />
          <aside
            className="relative flex w-64 max-w-[80vw] flex-col border-r border-hairline bg-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-16 items-center justify-between border-b border-hairline px-5">
              <span className="font-display text-base font-bold text-ink">Admin CMS</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="p-1 text-muted hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
                const active = tab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setTab(key);
                      setSidebarOpen(false);
                    }}
                    className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3.5 text-sm font-medium ${
                      active ? 'bg-[#FFC928] text-[#0B0D10]' : 'text-muted hover:bg-card hover:text-ink'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-hairline p-3">
              <button
                type="button"
                onClick={handleSignOut}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3.5 text-sm font-medium text-rose-500 hover:bg-rose-500/10"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-hairline bg-canvas px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-hairline text-ink"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-sm font-bold text-ink">
            {NAV_ITEMS.find((n) => n.key === tab)?.label}
          </span>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-hairline text-muted"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-5 sm:p-8 lg:p-10">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
