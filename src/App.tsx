import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { PortfolioProvider } from './context/PortfolioContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LoadingSpinner } from './components/Loading';
import { Home } from './pages/Home';

// Lazy-load secondary public routes so homepage loads with minimal JS
const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })));
const Projects = lazy(() => import('./pages/Projects').then((m) => ({ default: m.Projects })));
const ProjectDetails = lazy(() =>
  import('./pages/ProjectDetails').then((m) => ({ default: m.ProjectDetails })),
);
const Skills = lazy(() => import('./pages/Skills').then((m) => ({ default: m.Skills })));
const Experience = lazy(() => import('./pages/Experience').then((m) => ({ default: m.Experience })));
const Services = lazy(() => import('./pages/Services').then((m) => ({ default: m.Services })));
const Achievements = lazy(() =>
  import('./pages/Achievements').then((m) => ({ default: m.Achievements })),
);
const Blog = lazy(() => import('./pages/Blog').then((m) => ({ default: m.Blog })));
const ArticleDetails = lazy(() =>
  import('./pages/ArticleDetails').then((m) => ({ default: m.ArticleDetails })),
);
const Contact = lazy(() => import('./pages/Contact').then((m) => ({ default: m.Contact })));
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));

// Lazy-load Firebase Auth + Admin CMS so public visitors never download auth, storage, or admin bundles
const AdminPortal = lazy(() => import('./admin/AdminPortal'));

function RouteFallback() {
  return (
    <div className="flex min-h-[55vh] items-center justify-center bg-canvas">
      <LoadingSpinner label="Loading page..." />
    </div>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<RouteFallback />}>{children}</Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <ToastProvider>
            <PortfolioProvider>
              <BrowserRouter>
                <ScrollToTop />
                <Routes>
                  {/* Public Portfolio Routes */}
                  <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
                  <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
                  <Route path="/projects" element={<PublicLayout><Projects /></PublicLayout>} />
                  <Route path="/projects/:slug" element={<PublicLayout><ProjectDetails /></PublicLayout>} />
                  <Route path="/skills" element={<PublicLayout><Skills /></PublicLayout>} />
                  <Route path="/experience" element={<PublicLayout><Experience /></PublicLayout>} />
                  <Route path="/services" element={<PublicLayout><Services /></PublicLayout>} />
                  <Route path="/achievements" element={<PublicLayout><Achievements /></PublicLayout>} />
                  <Route path="/blog" element={<PublicLayout><Blog /></PublicLayout>} />
                  <Route path="/blog/:slug" element={<PublicLayout><ArticleDetails /></PublicLayout>} />
                  <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />

                  {/* Secret Admin CMS Route */}
                  <Route
                    path="/admin2253"
                    element={
                      <Suspense
                        fallback={
                          <div className="flex min-h-screen items-center justify-center bg-canvas">
                            <LoadingSpinner label="Loading admin..." />
                          </div>
                        }
                      >
                        <AdminPortal />
                      </Suspense>
                    }
                  />
                  <Route path="/admin2253/login" element={<Navigate to="/admin2253" replace />} />

                  {/* 404 Fallback */}
                  <Route path="*" element={<PublicLayout><NotFound /></PublicLayout>} />
                </Routes>
              </BrowserRouter>
            </PortfolioProvider>
          </ToastProvider>
        </ThemeProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
