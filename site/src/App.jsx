import React, { useEffect, useMemo, useState } from 'react';
import { MDXProvider } from '@mdx-js/react';
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { Github, Menu, Moon, Sun, X, ChevronLeft, ChevronRight } from 'lucide-react';
import docsConfig from '../../docs/docs.json';
import { mdxComponents } from './components/MintlifyComponents.jsx';

const mdxModules = import.meta.glob('../../docs/**/*.mdx', { eager: true });

function slugToRoute(slug) {
  return slug === 'home' ? '/' : `/${slug}`;
}

function getPageBySlug(slug) {
  const key = `../../docs/${slug}.mdx`;
  return mdxModules[key] || null;
}

function flattenNav(pages) {
  const flat = [];
  for (const item of pages) {
    if (typeof item === 'string') {
      flat.push(item);
    } else if (item && Array.isArray(item.pages)) {
      flat.push(...flattenNav(item.pages));
    }
  }
  return flat;
}

function Banner({ content }) {
  const [dismissed, setDismissed] = useState(false);
  if (!content || dismissed) return null;

  // Render simple markdown links [text](url)
  const parts = [];
  const regex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push(content.slice(lastIndex, match.index));
    }
    parts.push(
      <a
        key={match.index}
        href={match[2]}
        target="_blank"
        rel="noreferrer"
        className="underline font-medium hover:opacity-80"
      >
        {match[1]}
      </a>
    );
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < content.length) {
    parts.push(content.slice(lastIndex));
  }

  return (
    <div className="bg-zinc-900 dark:bg-zinc-800 text-zinc-100 text-xs sm:text-sm px-4 py-2 flex items-center justify-center relative">
      <div className="text-center pr-6">{parts}</div>
      {docsConfig.banner?.dismissible && (
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="关闭通知"
          className="absolute right-3 p-1 text-zinc-400 hover:text-white cursor-pointer"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

function SidebarNav({ navigation, currentPath, onNavigate }) {
  return (
    <nav className="space-y-6 text-sm">
      {navigation.map((item, idx) => {
        if (typeof item === 'string') {
          const mod = getPageBySlug(item);
          const label = mod?.frontmatter?.sidebarTitle || mod?.frontmatter?.title || item;
          const to = slugToRoute(item);
          const active = currentPath === to;
          return (
            <Link
              key={item}
              to={to}
              onClick={onNavigate}
              className={`block px-3 py-1.5 rounded-lg transition ${
                active
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium'
                  : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
              }`}
            >
              {label}
            </Link>
          );
        }

        return (
          <div key={item.group || idx}>
            <div className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {item.group}
            </div>
            <div className="space-y-1">
              {item.pages.map((slug) => {
                const mod = getPageBySlug(slug);
                const label = mod?.frontmatter?.sidebarTitle || mod?.frontmatter?.title || slug;
                const to = slugToRoute(slug);
                const active = currentPath === to;
                return (
                  <Link
                    key={slug}
                    to={to}
                    onClick={onNavigate}
                    className={`block px-3 py-1.5 rounded-lg transition ${
                      active
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium'
                        : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </nav>
  );
}

function DocPage({ slug, flatSlugs }) {
  const mod = getPageBySlug(slug);
  const { hash } = useLocation();

  useEffect(() => {
    if (mod?.frontmatter?.title) {
      document.title = `${mod.frontmatter.title} - ${docsConfig.name}`;
    }
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [slug, hash, mod]);

  if (!mod) {
    return <Navigate to="/" replace />;
  }

  const Content = mod.default;
  const fm = mod.frontmatter || {};
  const idx = flatSlugs.indexOf(slug);
  const prevSlug = idx > 0 ? flatSlugs[idx - 1] : null;
  const nextSlug = idx >= 0 && idx < flatSlugs.length - 1 ? flatSlugs[idx + 1] : null;
  const prevMod = prevSlug ? getPageBySlug(prevSlug) : null;
  const nextMod = nextSlug ? getPageBySlug(nextSlug) : null;

  return (
    <article id="content-area" className="max-w-3xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          {fm.title}
        </h1>
        {fm.description && (
          <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">
            {fm.description}
          </p>
        )}
      </header>

      <div className="doc-prose">
        <MDXProvider components={mdxComponents}>
          <Content />
        </MDXProvider>
      </div>

      <nav className="mt-12 pt-6 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4 text-sm">
        {prevSlug ? (
          <Link
            to={slugToRoute(prevSlug)}
            className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <ChevronLeft size={16} />
            <span>{prevMod?.frontmatter?.sidebarTitle || prevMod?.frontmatter?.title || prevSlug}</span>
          </Link>
        ) : (
          <span />
        )}
        {nextSlug ? (
          <Link
            to={slugToRoute(nextSlug)}
            className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 ml-auto"
          >
            <span>{nextMod?.frontmatter?.sidebarTitle || nextMod?.frontmatter?.title || nextSlug}</span>
            <ChevronRight size={16} />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}

export default function App() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('theme') === 'dark' ||
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const flatSlugs = useMemo(() => flattenNav(docsConfig.navigation.pages), []);

  return (
    <div className="min-h-screen flex flex-col">
      <Banner content={docsConfig.banner?.content} />

      <header className="sticky top-0 z-30 border-b border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/90 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-1.5 rounded-md text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              aria-label="切换导航菜单"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <Link to="/" className="font-semibold text-base tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="w-5 h-5" />
              <span>{docsConfig.name}</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://agentskills.io"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-block text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              英文原版
            </a>
            <button
              type="button"
              onClick={() => setDark(!dark)}
              className="p-2 rounded-lg text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              aria-label="切换深色模式"
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {docsConfig.navbar?.primary?.href && (
              <a
                href={docsConfig.navbar.primary.href}
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                aria-label="GitHub 仓库"
              >
                <Github size={18} />
              </a>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 flex-1 flex gap-8 py-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0">
          <div className="sticky top-22">
            <SidebarNav
              navigation={docsConfig.navigation.pages}
              currentPath={location.pathname}
            />
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative w-72 max-w-[80vw] bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 p-5 overflow-y-auto">
              <SidebarNav
                navigation={docsConfig.navigation.pages}
                currentPath={location.pathname}
                onNavigate={() => setMobileOpen(false)}
              />
            </aside>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          <Routes>
            {flatSlugs.map((slug) => (
              <Route
                key={slug}
                path={slugToRoute(slug)}
                element={<DocPage slug={slug} flatSlugs={flatSlugs} />}
              />
            ))}
            {(docsConfig.redirects || []).map((r) => (
              <Route
                key={r.source}
                path={r.source}
                element={<Navigate to={r.destination} replace />}
              />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <footer className="border-t border-zinc-200 dark:border-zinc-800 py-6 px-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
        Agent Skills 中文镜像文档 · 自动同步并翻译自{' '}
        <a
          href="https://github.com/agentskills/agentskills"
          target="_blank"
          rel="noreferrer"
          className="underline hover:text-zinc-800 dark:hover:text-zinc-200"
        >
          agentskills/agentskills
        </a>
        {' · '}文档采用 CC-BY-4.0 许可协议
      </footer>
    </div>
  );
}
