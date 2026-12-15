import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/site-chrome";
import { formatNaira } from "@/lib/domain";
import { neighbourhoodsQuery, propertiesQuery } from "@/lib/queries";

export const Route = createFileRoute("/neighbourhoods")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Calabar neighbourhoods — Rentwell AI" },
      {
        name: "description",
        content:
          "Demonstration profiles of Calabar neighbourhoods, with rent ranges from the demonstration listings and clear labels for what is not yet verified.",
      },
      { property: "og:title", content: "Calabar neighbourhoods — Rentwell AI" },
      {
        property: "og:description",
        content:
          "Demonstration profiles of Calabar neighbourhoods with rent ranges from the demonstration listings.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(neighbourhoodsQuery),
      context.queryClient.ensureQueryData(propertiesQuery),
    ]),
  component: NeighbourhoodsPage,
  errorComponent: () => (
    <p className="mx-auto max-w-6xl px-4 py-16 text-muted-foreground">
      Neighbourhoods could not be loaded. Please refresh the page.
    </p>
  ),
  notFoundComponent: () => <p className="mx-auto max-w-6xl px-4 py-16">Page not found.</p>,
});

const UNVERIFIED = ["Electricity supply", "Flood risk", "Safety", "Typical transport fares"];

function NeighbourhoodsPage() {
  const { data: neighbourhoods } = useSuspenseQuery(neighbourhoodsQuery);
  const { data: properties } = useSuspenseQuery(propertiesQuery);

  return (
    <>
      <PageHeader
        title="Explore neighbourhoods"
        intro="Demonstration profiles for six Calabar areas. Rent ranges are calculated from the demonstration listings; anything not independently confirmed is labelled."
      />
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 py-8 md:grid-cols-2">
        {neighbourhoods.map((n) => {
          const listings = properties.filter(
            (p) => p.area === n.name && p.isAvailable && p.riskFlags.length === 0,
          );
          const rents = listings.map((p) => p.annualRent);
          return (
            <article
              key={n.slug}
              className="flex flex-col rounded-2xl bg-background p-5 shadow-card ring-1 ring-border"
            >
              <h2 className="text-xl font-semibold text-foreground">{n.name}</h2>
              <p className="mt-2 text-sm text-foreground">{n.demoSummary}</p>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between gap-4 border-b border-border pb-2">
                  <dt className="text-muted-foreground">Demonstration listings</dt>
                  <dd className="font-medium text-foreground">{listings.length}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-border pb-2">
                  <dt className="text-muted-foreground">Annual rent range (demo data)</dt>
                  <dd className="text-right font-medium text-foreground">
                    {rents.length > 0
                      ? `${formatNaira(Math.min(...rents))} – ${formatNaira(Math.max(...rents))}`
                      : "No listings"}
                  </dd>
                </div>
                {UNVERIFIED.map((label) => (
                  <div
                    key={label}
                    className="flex justify-between gap-4 border-b border-border pb-2 last:border-0"
                  >
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="text-right italic text-muted-foreground">
                      Information not yet verified
                    </dd>
                  </div>
                ))}
              </dl>
              <Link
                to="/properties"
                search={{ area: n.name }}
                className="mt-4 text-sm font-semibold text-primary hover:underline"
              >
                See listings in {n.name}
              </Link>
            </article>
          );
        })}
      </div>
    </>
  );
}
