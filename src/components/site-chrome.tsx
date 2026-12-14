import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

const NAV = [
  { to: "/", label: "Find a home" },
  { to: "/properties", label: "Browse" },
  { to: "/affordability", label: "Rent calculator" },
  { to: "/risk-check", label: "Risk check" },
  { to: "/neighbourhoods", label: "Neighbourhoods" },
  { to: "/saved", label: "Saved" },
] as const;

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-primary" />
      <path
        d="M14 31 32 15l18 16M20 30v18h24V30"
        fill="none"
        className="stroke-primary-foreground"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="38" r="4" className="fill-gold" />
    </svg>
  );
}

export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <aside
        aria-label="Demonstration notice"
        className="bg-primary-deep px-4 py-1.5 text-center text-xs font-medium text-primary-foreground"
      >
        Hackathon demonstration · Every listing, price and photo here is fictional demonstration
        data
      </aside>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <LogoMark />
            <span className="font-display text-xl font-semibold text-foreground">
              Rentwell <span className="text-primary">AI</span>
            </span>
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                activeProps={{ className: "bg-accent text-primary" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <nav
          aria-label="Main (mobile)"
          className="flex gap-1 overflow-x-auto border-t border-border px-3 py-2 lg:hidden"
        >
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="shrink-0 rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground"
              activeProps={{ className: "bg-primary text-primary-foreground" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="mt-16 border-t border-border bg-background">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-muted-foreground md:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="flex items-center gap-2">
              <LogoMark className="size-7" />
              <span className="font-display text-lg font-semibold text-foreground">
                Rentwell AI
              </span>
            </div>
            <p className="mt-3 max-w-md">
              Find the right home, intelligently. A hackathon edition by JIVU &amp; CO, focused on
              Calabar, Cross River State, Nigeria.
            </p>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-foreground">About this demonstration</p>
            <p>
              Listings, prices, photos and neighbourhood profiles are fictional. No property shown
              is available to rent and none has been physically verified. Risk and affordability
              results are guidance only, not legal or financial advice.
            </p>
          </div>
          <p className="text-xs md:col-span-2">
            Copyright © 2026 JIVU &amp; CO. All rights reserved. This dedicated hackathon edition is
            publicly accessible for competition evaluation. No commercial use, redistribution or
            modification rights are granted except through express written permission or applicable
            law.
          </p>
        </div>
      </footer>
    </div>
  );
}

export function PageHeader({ title, intro }: { title: string; intro: string }) {
  return (
    <div className="border-b border-border bg-background">
      <div className="mx-auto max-w-6xl px-4 py-8 md:py-10">
        <h1 className="text-3xl font-semibold text-foreground md:text-4xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">{intro}</p>
      </div>
    </div>
  );
}
