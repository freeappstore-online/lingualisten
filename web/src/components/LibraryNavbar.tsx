import type { NavItem } from '@freeappstore/sdk/ui';

/** Direct, full-size navigation targets on phones; labels remain visible on desktop. */
export function LibraryNavbar({ items, currentPath, onNavigate }: {
  items: NavItem[];
  currentPath: string;
  onNavigate: (href: string) => void;
}) {
  const path = new URL(currentPath, window.location.origin).pathname;
  return (
    <nav aria-label="Main" className="flex shrink-0 items-center gap-[2px]">
      {items.map(item => {
        const active = path === item.href || item.href !== '/' && path.startsWith(`${item.href}/`);
        const backToAuthors = item.href === '/authors' && path.startsWith('/authors/');
        const label = backToAuthors ? 'Back to authors' : item.label;
        return (
          <a key={item.href} href={item.href} aria-label={label} title={label}
            aria-current={active ? 'page' : undefined}
            className={`flex h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-2 rounded-xl lg:px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${active ? 'bg-accent-soft text-accent' : 'text-ink hover:bg-accent-soft'}`}
            onClick={event => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              if (!active || path !== item.href) onNavigate(item.href);
            }}>
            {backToAuthors ? <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m12 5-7 7 7 7M5 12h14" /></svg> : item.icon}
            <span className="sr-only lg:not-sr-only">{label}</span>
          </a>
        );
      })}
    </nav>
  );
}
