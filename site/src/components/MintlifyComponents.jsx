import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownAZ,
  Code,
  FileCode,
  Info,
  Lightbulb,
  Rocket,
  Settings,
  Shuffle,
  AlertTriangle,
} from 'lucide-react';

const ICON_MAP = {
  rocket: Rocket,
  'file-code': FileCode,
  shuffle: Shuffle,
  'arrow-down-a-z': ArrowDownAZ,
  gear: Settings,
  code: Code,
  info: Info,
  lightbulb: Lightbulb,
};

export function Icon({ icon, size = 16, className = '' }) {
  const Component = ICON_MAP[icon];
  if (!Component) return null;
  return <Component size={size} className={`inline-block align-text-bottom ${className}`} />;
}

export function CardGroup({ cols = 2, children }) {
  const gridCols = cols === 1 ? 'grid-cols-1' : cols === 3 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-2';
  return <div className={`grid ${gridCols} gap-4 my-4`}>{children}</div>;
}

export function Card({ title, icon, href, children }) {
  const inner = (
    <div className="h-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 p-4 transition hover:border-zinc-400 dark:hover:border-zinc-600">
      {(title || icon) && (
        <div className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5">
          {icon && <Icon icon={icon} size={18} />}
          {title && <span>{title}</span>}
        </div>
      )}
      <div className="text-sm text-zinc-700 dark:text-zinc-300 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
        {children}
      </div>
    </div>
  );

  if (!href) return <div className="my-3">{inner}</div>;
  if (href.startsWith('http')) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className="block !no-underline">
        {inner}
      </a>
    );
  }
  return (
    <Link to={href} className="block !no-underline">
      {inner}
    </Link>
  );
}

export function Note({ children }) {
  return (
    <div className="my-4 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 px-4 py-3 text-sm text-blue-950 dark:text-blue-100 flex gap-3">
      <Info size={18} className="shrink-0 mt-0.5 text-blue-600 dark:text-blue-400" />
      <div className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0">{children}</div>
    </div>
  );
}

export function Tip({ children }) {
  return (
    <div className="my-4 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 px-4 py-3 text-sm text-emerald-950 dark:text-emerald-100 flex gap-3">
      <Lightbulb size={18} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
      <div className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0">{children}</div>
    </div>
  );
}

export function Warning({ children }) {
  return (
    <div className="my-4 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-3 text-sm text-amber-950 dark:text-amber-100 flex gap-3">
      <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
      <div className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0">{children}</div>
    </div>
  );
}

export function Tabs({ children }) {
  const items = React.Children.toArray(children).filter(Boolean);
  const [active, setActive] = useState(0);

  return (
    <div className="my-4 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
      <div className="flex flex-wrap gap-1 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-2 pt-2">
        {items.map((child, idx) => (
          <button
            key={child.props.title || idx}
            type="button"
            onClick={() => setActive(idx)}
            className={`px-3 py-1.5 text-sm font-medium rounded-t-md cursor-pointer transition ${
              active === idx
                ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 border border-b-0 border-zinc-200 dark:border-zinc-800'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {child.props.title}
          </button>
        ))}
      </div>
      <div className="p-4 bg-white dark:bg-zinc-950 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
        {items[active]}
      </div>
    </div>
  );
}

export function Tab({ children }) {
  return <div>{children}</div>;
}

export function DocLink({ href = '', children, ...props }) {
  if (href.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link to={href} {...props}>
        {children}
      </Link>
    );
  }
  if (href.startsWith('#')) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }
  return (
    <a href={href} target="_blank" rel="noreferrer" {...props}>
      {children}
    </a>
  );
}

export const mdxComponents = {
  Card,
  CardGroup,
  Note,
  Tip,
  Warning,
  Tabs,
  Tab,
  Icon,
  a: DocLink,
};
