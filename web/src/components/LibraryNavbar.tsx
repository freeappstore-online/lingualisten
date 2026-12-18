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
        return (
          <a key={item.href} href={item.href} aria-label={item.label} title={item.label}
            aria-current={active ? 'page' : undefined}
            className={`flex h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-2 rounded-xl lg:px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${active ? 'bg-accent-soft text-accent' : 'text-ink hover:bg-accent-soft'}`}
            onClick={event => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              if (!active || path !== item.href) onNavigate(item.href);
            }}>
            {item.icon}
            <span className="sr-only lg:not-sr-only">{item.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
