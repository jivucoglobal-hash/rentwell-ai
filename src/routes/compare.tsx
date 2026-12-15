import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Check, Minus } from "lucide-react";

import { PageHeader } from "@/components/site-chrome";
import { propertyCosts } from "@/lib/costs";
import {
  AMENITY_KEYS,
  AMENITY_LABELS,
  DEMO_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
  formatNaira,
} from "@/lib/domain";
import { propertyImage } from "@/lib/images";
import { propertiesQuery } from "@/lib/queries";
import { textParams } from "@/lib/search-params";

export const Route = createFileRoute("/compare")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>) => textParams(search, ["codes"]),
  head: () => ({
    meta: [
      { title: "Compare homes side by side — Rentwell AI" },
      {
        name: "description",
        content:
          "Compare demonstration listings by rent, total move-in cost, location and amenities.",
      },
      { property: "og:title", content: "Compare homes side by side — Rentwell AI" },
      {
        property: "og:description",
        content:
          "Compare demonstration listings by rent, total move-in cost, location and amenities.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(propertiesQuery),
  component: ComparePage,
  errorComponent: () => (
    <p className="mx-auto max-w-6xl px-4 py-16 text-muted-foreground">
      The comparison could not be loaded. Please refresh the page.
    </p>
  ),
  notFoundComponent: () => <p className="mx-auto max-w-6xl px-4 py-16">Page not found.</p>,
});

function ComparePage() {
  const { codes } = Route.useSearch();
  const { data: properties } = useSuspenseQuery(propertiesQuery);
  const wanted = (codes ?? "").split(",").slice(0, 3);
  const chosen = wanted.flatMap((c) => properties.filter((p) => p.code === c));
  const cheapest = Math.min(...chosen.map((p) => propertyCosts(p).total));

  if (chosen.length < 2) {
    return (
      <>
        <PageHeader title="Compare homes" intro="See two or three homes side by side." />
        <div className="mx-auto max-w-6xl px-4 py-8">
          <p className="text-foreground">
            Choose at least two homes to compare. Tick “Compare” on your search results or your
            saved homes.
          </p>
          <Link
            to="/saved"
            className="mt-3 inline-block font-semibold text-primary hover:underline"
          >
            Go to saved homes
          </Link>
        </div>
      </>
    );
  }

  const rows: { label: string; cells: string[] }[] = [
    { label: "Area", cells: chosen.map((p) => p.area) },
    { label: "Home type", cells: chosen.map((p) => PROPERTY_TYPE_LABELS[p.propertyType]) },
    { label: "Annual rent", cells: chosen.map((p) => formatNaira(p.annualRent)) },
    {
      label: "Fees and deposits",
      cells: chosen.map((p) => formatNaira(propertyCosts(p).total - p.annualRent)),
    },
    { label: "Transport (demo rating)", cells: chosen.map((p) => p.transportAccess) },
    {
      label: "Near University of Calabar",
      cells: chosen.map((p) => (p.nearUniversity ? "Yes" : "No")),
    },
    { label: "Document review", cells: chosen.map((p) => DEMO_STATUS_LABELS[p.demoStatus]) },
    {
      label: "Warning signs",
      cells: chosen.map((p) =>
        p.riskFlags.length === 0 ? "None recorded" : `${p.riskFlags.length} recorded`,
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Compare homes"
        intro="Rent, real move-in cost, location and amenities side by side. All figures come from the demonstration records."
      />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="overflow-x-auto rounded-2xl bg-background shadow-card ring-1 ring-border">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="w-44 p-4 text-left align-bottom font-semibold text-muted-foreground"
                >
                  Feature
                </th>
                {chosen.map((p) => (
                  <th key={p.code} scope="col" className="p-4 text-left align-top">
                    <img
                      src={propertyImage(p.imageKeys[0]).url}
                      alt=""
                      width={1200}
                      height={900}
                      className="aspect-[4/3] w-full rounded-xl object-cover"
                    />
                    <Link
                      to="/properties/$code"
                      params={{ code: p.code }}
                      className="mt-2 block font-semibold text-foreground hover:text-primary"
                    >
                      {p.title}
                    </Link>
                    <span className="text-xs font-normal text-muted-foreground">
                      {p.code} · Demo listing
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-t border-border">
                  <th scope="row" className="p-4 text-left font-medium text-muted-foreground">
                    {row.label}
                  </th>
                  {row.cells.map((cell, i) => (
                    <td key={i} className="p-4 text-foreground">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t border-border bg-secondary">
                <th scope="row" className="p-4 text-left font-semibold text-foreground">
                  Total to move in
                </th>
                {chosen.map((p) => {
                  const total = propertyCosts(p).total;
                  return (
                    <td key={p.code} className="p-4 text-base font-bold text-primary">
                      {formatNaira(total)}
                      {total === cheapest ? (
                        <span className="ml-2 rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold text-success">
                          Lowest
                        </span>
                      ) : null}
                    </td>
                  );
                })}
              </tr>
              {AMENITY_KEYS.map((key) => (
                <tr key={key} className="border-t border-border">
                  <th scope="row" className="p-4 text-left font-medium text-muted-foreground">
                    {AMENITY_LABELS[key]}
                  </th>
                  {chosen.map((p) => (
                    <td key={p.code} className="p-4">
                      {p.amenities.includes(key) ? (
                        <Check className="size-5 text-success" aria-label="Yes" />
                      ) : (
                        <Minus className="size-5 text-muted-foreground" aria-label="No" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
