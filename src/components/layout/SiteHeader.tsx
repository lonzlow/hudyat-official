"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, Search, Sun, Moon, Bookmark } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { SearchPalette } from "./SearchPalette";
import { SAVED_ADDED_EVENT } from "@/lib/saved";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const navItems = [
  { label: "Home", href: "/" },
  { label: "News", href: "/news" },
  { label: "Newsroom", href: "/newsroom" },
  { label: "Feature", href: "/feature" },
  { label: "Editorial", href: "/editorial" },
  { label: "Opinion", href: "/opinion" },
  { label: "Literary", href: "/literary" },
  { label: "Sports", href: "/sports" },
  { label: "Archive", href: "/archive" },
  { label: "About Us", href: "/about" },
];

// Whole path segments only: /newsroom must not light up "News".
const isCurrent = (pathname: string | null, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || !!pathname?.startsWith(`${href}/`);

const iconButton =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground/75 transition-[color,background-color,transform] duration-150 ease-out active:scale-[0.96] hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * The one header: translucent paper that stays at the top and lets the page show through.
 * It carries the logo, the sections, and the reader tools (search, saved stories, theme).
 */
export const SiteHeader = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  // Keyboard-opened search skips its animation: it is used too often to wait for.
  const [searchInstant, setSearchInstant] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();

  // eslint-disable-next-line react-hooks/set-state-in-effect -- theme is only known after mount
  useEffect(() => setMounted(true), []);

  // "/" opens search unless the reader is typing; Ctrl/⌘+K always does.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchInstant(true);
        setSearchOpen(true);
        return;
      }
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const typing = !!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if (typing) return;
      e.preventDefault();
      setSearchInstant(true);
      setSearchOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Saving a story anywhere nudges the Saved icon, so the reader sees where it went.
  const savedIcon = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const nudge = () => {
      if (reducedMotion()) return;
      savedIcon.current?.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.3)" }, { transform: "scale(1)" }],
        { duration: 300, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      );
    };
    window.addEventListener(SAVED_ADDED_EVENT, nudge);
    return () => window.removeEventListener(SAVED_ADDED_EVENT, nudge);
  }, []);

  // resolvedTheme, not theme: with "system" the toggle must flip what the reader actually sees.
  const dark = mounted && resolvedTheme === "dark";

  // The new theme grows as a circle from the toggle (view transition). The class is applied by
  // hand inside the snapshot callback because next-themes applies it in an effect, too late for it.
  const toggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = dark ? "light" : "dark";
    if (!document.startViewTransition || reducedMotion()) {
      setTheme(next);
      return;
    }
    const root = document.documentElement;
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.classList.add("theme-reveal");
    const transition = document.startViewTransition(() => {
      root.classList.remove("light", "dark");
      root.classList.add(next);
      root.style.colorScheme = next;
      setTheme(next);
    });
    transition.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 450, easing: "cubic-bezier(0.23, 1, 0.32, 1)", pseudoElement: "::view-transition-new(root)" },
        ),
      )
      .catch(() => {});
    transition.finished.finally(() => root.classList.remove("theme-reveal"));
  };

  return (
    <header
      className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70 [@media(prefers-reduced-transparency:reduce)]:!bg-background [@media(prefers-reduced-transparency:reduce)]:!backdrop-blur-none"
      style={{ viewTransitionName: "site-header" }}
    >
      <div className="container flex h-16 items-center gap-4 md:h-[72px]">
        <Link href="/" className="flex shrink-0 items-center gap-3 rounded-md focus-ring" aria-label="Hudyat home">
          <Image src="/hudyat-wordmark.png" alt="" width={138} height={56} className="h-11 w-auto md:h-14" priority />
          <span className="hidden border-l border-border pl-3 text-[10px] font-semibold uppercase leading-snug tracking-[0.2em] text-muted-foreground sm:block xl:hidden 2xl:block">
            New Era University
            <br />
            Student Publication
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden flex-1 justify-center xl:flex">
          <ul className="flex items-center">
            {navItems.map((item) => {
              const current = isCurrent(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "group relative block whitespace-nowrap rounded-md px-2 py-2 text-[12px] font-semibold uppercase tracking-normal transition-colors hover:text-primary focus-ring",
                      current ? "text-primary" : "text-foreground",
                    )}
                  >
                    {item.label}
                    {/* Underline grows from the left on hover and stays under the current page. */}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-2 -bottom-0.5 h-0.5 origin-left rounded-full bg-primary transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:scale-x-100",
                        current ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-0.5 xl:ml-0">
          <button
            type="button"
            onClick={() => {
              setSearchInstant(false);
              setSearchOpen(true);
            }}
            aria-haspopup="dialog"
            aria-keyshortcuts="/ Control+K Meta+K"
            aria-label="Search stories"
            className={cn(iconButton, "lg:w-auto lg:gap-2 lg:rounded-full lg:border lg:border-border lg:px-3.5 lg:text-sm")}
          >
            <Search className="h-4 w-4" aria-hidden />
            <span className="hidden lg:inline">Search</span>
            <kbd className="hidden rounded border border-border px-1.5 font-sans text-[11px] leading-5 text-muted-foreground lg:inline">
              /
            </kbd>
          </button>

          <Link href="/saved" aria-label="Saved stories" className={iconButton}>
            <Bookmark ref={savedIcon} className="h-4 w-4" aria-hidden />
          </Link>

          <button
            type="button"
            className={iconButton}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            onClick={toggleTheme}
          >
            {/* A new key remounts the icon so it turns in on every switch. */}
            {dark ? (
              <Sun key="sun" className="h-4 w-4 animate-in spin-in-90 fade-in duration-300" aria-hidden />
            ) : (
              <Moon key="moon" className="h-4 w-4 animate-in spin-in-90 fade-in duration-300" aria-hidden />
            )}
          </button>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-11 w-11 xl:hidden" aria-label="Open menu">
                <Menu className="h-5 w-5" aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetTitle className="font-display text-2xl text-foreground">Hudyat</SheetTitle>
              <nav aria-label="Primary">
                <ul className="mt-6 flex flex-col gap-1">
                  {navItems.map((item, i) => {
                    const current = isCurrent(pathname, item.href);
                    return (
                      <li
                        key={item.href}
                        className="animate-in fade-in slide-in-from-right-2 fill-mode-both duration-300"
                        style={{ animationDelay: `${60 + i * 30}ms` }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          aria-current={current ? "page" : undefined}
                          className={cn(
                            "block px-3 py-3 text-base font-medium rounded-md hover:bg-muted hover:text-primary transition-colors focus-ring",
                            current && "text-primary",
                          )}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <SearchPalette open={searchOpen} onOpenChange={setSearchOpen} instant={searchInstant} />
    </header>
  );
};
