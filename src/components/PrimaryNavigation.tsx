"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import type { Section, Subsection } from "@/lib/data";

const SECTIONS = [
  { href: "/", label: "Home" },
  { href: "/newspaper", label: "Newspaper" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

// The desktop ribbon's top-level sections, in editorial order. Their
// subsections (WordPress child categories) open in a dropdown. A section only
// shows once it has posts; labels come from WordPress. Interview stays until
// its posts are moved into the new sections.
const RIBBON = [
  { slug: "news", label: "News" },
  { slug: "opinion", label: "Opinions" },
  { slug: "daily-akokite-lite", label: "Daily Akokite Lite" },
  { slug: "arts", label: "Arts" },
  { slug: "interview", label: "Interview" },
];
// Shown when WordPress can't be reached.
const FALLBACK_RIBBON = RIBBON.slice(0, 2);

export default function PrimaryNavigation({
  sections = [],
}: {
  sections?: Section[];
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (!open) {
      if (wasOpen.current) triggerRef.current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const ribbon =
    sections.length > 0
      ? RIBBON.flatMap((r) => {
          const s = sections.find((x) => x.slug === r.slug);
          return s ? [{ slug: r.slug, label: s.name, children: s.children }] : [];
        })
      : FALLBACK_RIBBON.map((r) => ({ ...r, children: [] as Subsection[] }));
  // Drawer: every section with posts, or the ribbon if WordPress is unreachable.
  // The ribbon's sections come first, in editorial order, then the rest by
  // post count (sections arrive sorted by count).
  const rank = (slug: string) => {
    const i = RIBBON.findIndex((r) => r.slug === slug);
    return i === -1 ? RIBBON.length : i;
  };
  const drawer: (Subsection & { children: Subsection[] })[] =
    sections.length > 0
      ? [...sections].sort((a, b) => rank(a.slug) - rank(b.slug))
      : ribbon.map((r) => ({ name: r.label, slug: r.slug, children: [] }));

  return (
    <nav className="border-b border-black" aria-label="Primary">
      <div className="site-container">
                <div className="flex items-center justify-between h-12">
          {/* Top row: Home | Newspaper | About | Contact */}
          <div className="flex items-center gap-3 sm:gap-5 md:gap-8 min-w-0 overflow-x-auto no-scrollbar">
            {SECTIONS.map((s) => (
              <Link
                key={s.href}
                href={s.href}
                className="text-[10px] font-sans font-bold uppercase tracking-[0.08em] sm:tracking-[0.16em] text-ink hover:text-brand whitespace-nowrap transition-colors"
              >
                {s.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4 shrink-0 pl-3">
            {/* Search field - visible next to the menu button */}
            <form action="/search" method="get" className="hidden sm:flex items-center">
              <label htmlFor="nav-q" className="sr-only">
                Search stories
              </label>
              <input
                id="nav-q"
                name="q"
                type="search"
                placeholder="Search stories…"
                className="w-40 px-2 py-1 text-sm border-b border-black/20 bg-transparent focus:outline-none focus:border-brand"
              />
            </form>

            {/* Menu button: NYT-style "≡ SECTIONS" */}
            <button
              type="button"
              className="flex items-center gap-2 px-2.5 sm:px-3 h-9 border border-black hover:bg-black hover:text-white transition-colors group"
              ref={triggerRef}
              aria-label="Open all sections"
              aria-expanded={open}
              aria-controls="sections-drawer"
              onClick={() => setOpen(true)}
            >
              <span className="flex flex-col gap-[4px]">
                <span className="block w-[18px] h-[1.5px] bg-current" />
                <span className="block w-[18px] h-[1.5px] bg-current" />
                <span className="block w-[18px] h-[1.5px] bg-current" />
              </span>
              <span className="hidden sm:inline text-[10px] font-sans font-bold uppercase tracking-[0.12em]">
                Sections
              </span>
            </button>
          </div>
        </div>

        {/* Category ribbon: tablet/desktop only; phones use the Sections drawer.
            No overflow clipping here, or the dropdowns would be cut off. */}
        <div className="hidden md:block border-t border-black/10 py-2">
          <ul className="flex items-center justify-center gap-6">
            {ribbon.map((r) => (
              <li key={r.slug} className="relative group">
                <Link
                  href={`/category/${r.slug}`}
                  className="flex items-center gap-1 text-[9px] font-sans font-bold uppercase tracking-[0.14em] text-ink/60 hover:text-brand group-hover:text-brand whitespace-nowrap transition-colors"
                >
                  {r.label}
                  {r.children.length > 0 && (
                    <svg
                      width="7"
                      height="7"
                      viewBox="0 0 10 10"
                      aria-hidden="true"
                      className="transition-transform group-hover:rotate-180 group-focus-within:rotate-180"
                    >
                      <path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    </svg>
                  )}
                </Link>
                {r.children.length > 0 && (
                  <SubsectionPanel label={r.label} slug={r.slug} items={r.children} />
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Drawer: all sections (right-slide, holds every category with posts) */}
        <div
          className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}
          inert={!open}
        >
          <div
            className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${
              open ? "opacity-100" : "opacity-0"
            }`}
            onClick={() => setOpen(false)}
          />

          <aside
            id="sections-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="All sections"
            className={`absolute top-0 right-0 h-full w-full max-w-sm bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
              open ? "translate-x-0" : "translate-x-full"
            }`}
          >
            <div className="flex items-center justify-between px-6 h-16 border-b-2 border-black shrink-0">
              <span className="font-display text-lg font-bold tracking-tight">
                All Sections
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 flex items-center justify-center border border-black hover:bg-black hover:text-white transition-colors"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  aria-hidden="true"
                >
                  <path d="M5 5l14 14M19 5L5 19" strokeLinecap="square" />
                </svg>
              </button>
            </div>

            <div className="overflow-y-auto flex-1 px-6 py-5">
              <p className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-ink/40 mb-3">
                Pages
              </p>
              <ul className="flex flex-col gap-1 pb-5 border-b border-black/10">
                {SECTIONS.map((s) => (
                  <li key={s.href}>
                    <Link
                      href={s.href}
                      className="block py-2 font-sans text-sm font-bold uppercase tracking-[0.12em] hover:text-brand transition-colors"
                      onClick={() => setOpen(false)}
                    >
                      {s.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <p className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-ink/40 mt-5 mb-3">
                {drawer.length} Sections
              </p>
              <ul className="flex flex-col">
                {drawer.map((s) => (
                  <li key={s.slug} className="border-b border-black/5 last:border-0 py-3">
                    <Link
                      href={`/category/${s.slug}`}
                      className="block font-display text-xl font-bold leading-tight hover:text-brand transition-colors"
                      onClick={() => setOpen(false)}
                    >
                      {s.name}
                    </Link>
                    {s.children.length > 0 && (
                      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5" aria-label={`${s.name} subsections`}>
                        {s.children.map((c) => (
                          <li key={c.slug}>
                            <Link
                              href={`/category/${c.slug}`}
                              className="font-sans text-[13px] text-ink/65 hover:text-brand transition-colors"
                              onClick={() => setOpen(false)}
                            >
                              {c.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-black/10 px-6 py-4 shrink-0">
              <p className="text-[10px] font-sans uppercase tracking-[0.16em] text-ink/40">
                {drawer.length} sections total
              </p>
              <form action="/search" method="get" className="flex items-center gap-2 mt-3">
                <label htmlFor="drawer-q" className="sr-only">
                  Search stories
                </label>
                <input
                  id="drawer-q"
                  name="q"
                  type="search"
                  placeholder="Search stories…"
                  className="flex-1 px-2 py-2 text-sm border-b border-black/20 bg-transparent focus:outline-none focus:border-brand"
                />
                <button
                  type="submit"
                  className="px-3 py-2 text-[11px] font-sans font-bold uppercase tracking-[0.14em] border border-black hover:bg-black hover:text-white transition-colors"
                >
                  Search
                </button>
              </form>
            </div>
          </aside>
        </div>
      </div>
    </nav>
  );
}

// NYT-style dropdown under a ribbon section: opens on hover, and on keyboard
// focus (focus-within), so Tab reaches every subsection link.
function SubsectionPanel({
  label,
  slug,
  items,
}: {
  label: string;
  slug: string;
  items: Subsection[];
}) {
  const wide = items.length > 8;
  return (
    <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 z-40 hidden group-hover:block group-focus-within:block">
      <div
        className={`bg-white border border-black shadow-[0_10px_30px_rgba(0,0,0,0.12)] px-6 pt-4 pb-5 ${
          wide ? "w-[600px]" : "w-[420px]"
        }`}
      >
        <p className="text-[9px] font-sans font-bold uppercase tracking-[0.2em] text-ink/40 pb-2 mb-1 border-b border-black">
          {label}
        </p>
        <ul className={`grid gap-x-8 ${wide ? "grid-cols-3" : "grid-cols-2"}`}>
          {items.map((c) => (
            <li key={c.slug} className="border-b border-black/5">
              <Link
                href={`/category/${c.slug}`}
                className="block py-2 font-sans text-[13px] font-medium text-ink hover:text-brand transition-colors"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href={`/category/${slug}`}
          className="inline-block mt-3 text-[9px] font-sans font-bold uppercase tracking-[0.16em] text-ink hover:text-brand transition-colors"
        >
          All {label} →
        </Link>
      </div>
    </div>
  );
}
