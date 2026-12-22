import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          // GitHub Pages cannot rewrite arbitrary React Router paths to
          // index.html. Generate a real index.html for each public route so
          // direct requests return HTTP 200 and React Router renders the page.
          // Each route also gets its own crawlable title, description and canonical URL.
          const indexFile = path.join(distDir, 'index.html');
          if (fs.existsSync(indexFile)) {
            const siteUrl = 'https://jeevan-bhatt.com.np';
            const routeMetadata: Record<string, {title: string; description: string}> = {
              about: {
                title: 'About Me | Jeevan Bhatt',
                description: 'Learn about Jeevan Bhatt, his background in software development, design, education, and his founder journey at Novica Labs.',
              },
              projects: {
                title: 'Projects & Case Studies | Jeevan Bhatt',
                description: 'Explore Jeevan Bhatt’s portfolio of web platforms, Android apps, educational technology, graphic design, and creative projects.',
              },
              blog: {
                title: 'Blog & Articles | Jeevan Bhatt',
                description: 'Read Jeevan Bhatt’s articles, engineering notes, and design lessons on web development, Android, education, and creative technology.',
              },
              'blog/web-development-roadmap-2027': {
                title: 'How to Start Web Development in 2027 | Jeevan Bhatt',
                description: 'A practical beginner roadmap covering HTML, CSS, JavaScript, Git, React, projects, and deployment.',
              },
              'blog/android-app-development-kotlin': {
                title: 'Android App Development with Kotlin | Jeevan Bhatt',
                description: 'A practical introduction to native Android development with Kotlin, app architecture, data, testing, and release preparation.',
              },
              'blog/ui-ux-design-principles': {
                title: 'UI/UX Design Principles for Better Digital Products | Jeevan Bhatt',
                description: 'Learn practical UI and UX principles covering hierarchy, consistency, feedback, accessibility, responsive design, and usability testing.',
              },
              'blog/ai-in-education-student-learning': {
                title: 'How AI Is Transforming Education | Jeevan Bhatt',
                description: 'Explore responsible ways AI can support explanations, practice, feedback, accessibility, and teacher workflows.',
              },
              'blog/building-novica-labs-edtech-startup-lessons': {
                title: 'Building Novica Labs: Lessons from an EdTech Startup | Jeevan Bhatt',
                description: 'Lessons from building an education technology initiative: student needs, useful content, web and mobile products, trust, and iteration.',
              },
              skills: {
                title: 'Skills & Expertise | Jeevan Bhatt',
                description: 'Explore Jeevan Bhatt’s skills in software development, UI/UX and graphic design, video editing, content creation, and teaching.',
              },
              experience: {
                title: 'Experience & Education | Jeevan Bhatt',
                description: 'Explore Jeevan Bhatt’s experience in education, software projects, design, leadership at Novica Labs, and academic background.',
              },
              services: {
                title: 'Services | Jeevan Bhatt',
                description: 'Explore services offered by Jeevan Bhatt, including graphic design, web development, UI/UX design, video editing, and Android app development.',
              },
              achievements: {
                title: 'Certificates & Achievements | Jeevan Bhatt',
                description: 'View certificates, milestones, and professional achievements published by Jeevan Bhatt.',
              },
              contact: {
                title: 'Contact Jeevan Bhatt | Projects & Collaboration',
                description: 'Contact Jeevan Bhatt about web development, Android applications, UI/UX design, video editing, educational projects, and collaborations.',
              },
            };

            const escapeHtml = (value: string) =>
              value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            const updateMeta = (html: string, attribute: 'name' | 'property', key: string, value: string) => {
              const tag = `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`;
              const pattern = new RegExp(`<meta\\s+[^>]*${attribute}=["']${key}["'][^>]*>`, 'i');
              return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `  ${tag}\n</head>`);
            };

            for (const [route, metadata] of Object.entries(routeMetadata)) {
              const routeDir = path.join(distDir, route);
              fs.mkdirSync(routeDir, {recursive: true});
              const canonicalUrl = `${siteUrl}/${route}`;
              let routeHtml = fs.readFileSync(indexFile, 'utf8');
              routeHtml = routeHtml.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(metadata.title)}</title>`);
              routeHtml = updateMeta(routeHtml, 'name', 'description', metadata.description);
              routeHtml = updateMeta(routeHtml, 'property', 'og:title', metadata.title);
              routeHtml = updateMeta(routeHtml, 'property', 'og:description', metadata.description);
              routeHtml = updateMeta(routeHtml, 'property', 'og:url', canonicalUrl);
              routeHtml = updateMeta(routeHtml, 'name', 'twitter:title', metadata.title);
              routeHtml = updateMeta(routeHtml, 'name', 'twitter:description', metadata.description);

              // Add Article structured data to individual blog post HTML so it is
              // available to crawlers before the React application hydrates.
              if (route.startsWith('blog/')) {
                const articleSchema = {
                  '@context': 'https://schema.org',
                  '@type': 'Article',
                  headline: metadata.title.replace(/ \\| Jeevan Bhatt$/, ''),
                  description: metadata.description,
                  author: {
                    '@type': 'Person',
                    '@id': `${siteUrl}/#person`,
                    name: 'Jeevan Bhatt',
                    url: `${siteUrl}/`,
                  },
                  publisher: {
                    '@type': 'Person',
                    '@id': `${siteUrl}/#person`,
                    name: 'Jeevan Bhatt',
                  },
                  mainEntityOfPage: {
                    '@type': 'WebPage',
                    '@id': canonicalUrl,
                  },
                  datePublished: '2026-12-22',
                  dateModified: '2026-12-22',
                  inLanguage: 'en',
                };
                const articleScript = `<script type="application/ld+json">${JSON.stringify(articleSchema).replace(/</g, '\\\\u003c')}</script>`;
                routeHtml = routeHtml.replace('</head>', `  ${articleScript}\\n</head>`);
              }

              routeHtml = routeHtml.replace(
                /<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/>/i,
                `<link rel="canonical" href="${canonicalUrl}" />`,
              );
              fs.writeFileSync(path.join(routeDir, 'index.html'), routeHtml);
            }

            // Keep a fallback document for any unlisted client-side route.
            fs.copyFileSync(indexFile, path.join(distDir, '404.html'));
          }
        },
      },
    ],
    // Pre-bundle core libraries at boot so lazy discovery with HMR disabled stays unified.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'react-router-dom', 'framer-motion', 'lucide-react'],
    },
    build: {
      target: 'es2020',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('@firebase/firestore') || id.includes('firebase/firestore')) {
              return 'firebase-firestore';
            }
            if (id.includes('@firebase/auth') || id.includes('firebase/auth')) {
              return 'firebase-auth';
            }
            if (id.includes('@firebase/storage') || id.includes('firebase/storage')) {
              return 'firebase-storage';
            }
            if (id.includes('@firebase') || id.includes('firebase')) return 'firebase-app';
            if (id.includes('framer-motion')) return 'motion';
            if (id.includes('react-dom') || id.includes('react-router') || id.includes('/react/')) {
              return 'react-vendor';
            }
            if (id.includes('lucide-react')) return 'icons';
            return undefined;
          },
        },
      },
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
