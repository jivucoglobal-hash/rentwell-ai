import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Calculator, Home, Map, ShieldAlert } from "lucide-react";

import { PropertyCard } from "@/components/property-bits";
import { EXAMPLE_REQUESTS, SearchBox } from "@/components/search-box";
import { propertyImage } from "@/lib/images";
import { propertiesQuery } from "@/lib/queries";

const TITLE = "Rentwell AI — Find the right home, intelligently";
const DESCRIPTION =
  "Describe the home you need in English or Pidgin. Rentwell AI matches you to demonstration listings in Calabar and shows the full cost to move in.";

// The home route ships no og:image, so serve-time hosting can inject the project's social preview.
export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(propertiesQuery),
  component: Index,
  errorComponent: () => (
    <p className="mx-auto max-w-6xl px-4 py-16 text-muted-foreground">
      The demonstration listings could not be loaded. Please refresh the page.
    </p>
  ),
  notFoundComponent: () => <p className="mx-auto max-w-6xl px-4 py-16">Page not found.</p>,
});

const ACTIONS = [
  {
    to: "/properties",
    icon: Home,
    title: "Find my home",
    text: "Browse every demonstration listing by area, type and rent.",
  },
  {
    to: "/risk-check",
    icon: ShieldAlert,
    title: "Check rental risk",
    text: "Spot common warning signs before you pay anyone.",
  },
  {
    to: "/affordability",
    icon: Calculator,
    title: "Calculate my rent",
    text: "See the real cost to move in, fees and deposits included.",
  },
  {
    to: "/neighbourhoods",
    icon: Map,
    title: "Explore neighbourhoods",
    text: "Compare demonstration profiles of Calabar areas.",
  },
] as const;

function Index() {
  const { data: properties } = useSuspenseQuery(propertiesQuery);
  const featured = properties.filter((p) => p.isAvailable && p.riskFlags.length === 0).slice(0, 6);
  const hero = propertyImage("flats_exterior");

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <img
          src={hero.url}
          alt=""
          width={1200}
          height={900}
          fetchPriority="high"
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div
          className="absolute inset-0 -z-10 opacity-95"
          style={{ background: "var(--gradient-hero)" }}
        />
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:py-20 lg:grid-cols-[1fr_1.05fr] lg:items-center">
          <div className="text-primary-foreground">
            <p className="inline-block rounded-full bg-gold px-3 py-1 text-xs font-semibold uppercase tracking-wide text-gold-foreground">
              Calabar · Hackathon demonstration
            </p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">
              Find the right home, intelligently.
            </h1>
            <p className="mt-4 max-w-md text-base opacity-90 md:text-lg">
              Tell Rentwell AI what you need and what you can pay. It reads your request, matches it
              to listings, explains every recommendation and shows the full cost to move in.
            </p>
          </div>
          <div>
            <SearchBox />
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary-foreground/80">
                Try an example
              </p>
              <ul className="mt-2 space-y-2">
                {EXAMPLE_REQUESTS.map((example) => (
                  <li key={example}>
                    <Link
                      to="/search"
                      search={{ q: example }}
                      className="block rounded-xl bg-background/10 px-3 py-2 text-sm text-primary-foreground ring-1 ring-primary-foreground/20 transition-colors hover:bg-background/20"
                    >
                      “{example}”
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ACTIONS.map((action) => (
            <Link
              key={action.to}
              to={action.to}
              className="group rounded-2xl bg-card p-5 shadow-card ring-1 ring-border transition-transform hover:-translate-y-0.5"
            >
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                <action.icon className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-3 font-sans text-base font-semibold text-foreground group-hover:text-primary">
                {action.title}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{action.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">Demonstration listings</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Fictional records created for this hackathon. None is available to rent.
            </p>
          </div>
          <Link to="/properties" className="text-sm font-semibold text-primary hover:underline">
            View all listings
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <PropertyCard key={p.code} property={p} />
          ))}
        </div>
      </section>
    </>
  );
}
