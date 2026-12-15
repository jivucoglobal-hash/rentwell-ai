import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { PropertyCard } from "@/components/property-bits";
import { SaveButton } from "@/components/save-button";
import { PageHeader } from "@/components/site-chrome";
import { AREAS, PROPERTY_TYPES, PROPERTY_TYPE_LABELS, formatNaira } from "@/lib/domain";
import { propertiesQuery } from "@/lib/queries";
import { textParams } from "@/lib/search-params";

const RENT_STEPS = [150_000, 250_000, 350_000, 500_000, 750_000, 1_000_000, 1_500_000];

export const Route = createFileRoute("/properties/")({
  staticData: { sitemap: true },
  validateSearch: (search: Record<string, unknown>) => textParams(search, ["area", "type", "max"]),
  head: () => ({
    meta: [
      { title: "Browse demonstration listings in Calabar — Rentwell AI" },
      {
        name: "description",
        content:
          "Filter fictional demonstration listings across Calabar by area, home type and annual rent.",
      },
      { property: "og:title", content: "Browse demonstration listings in Calabar — Rentwell AI" },
      {
        property: "og:description",
        content: "Filter demonstration listings across Calabar by area, home type and annual rent.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(propertiesQuery),
  component: BrowsePage,
  errorComponent: () => (
    <p className="mx-auto max-w-6xl px-4 py-16 text-muted-foreground">
      The listings could not be loaded. Please refresh the page.
    </p>
  ),
  notFoundComponent: () => <p className="mx-auto max-w-6xl px-4 py-16">Page not found.</p>,
});

const selectClass =
  "mt-1.5 h-11 w-full rounded-md border border-input bg-background px-3 text-base text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

function BrowsePage() {
  const { data: properties } = useSuspenseQuery(propertiesQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const max = Number(search.max) > 0 ? Number(search.max) : null;

  const visible = properties.filter(
    (p) =>
      (!search.area || p.area === search.area) &&
      (!search.type || p.propertyType === search.type) &&
      (max === null || p.annualRent <= max),
  );

  function update(key: "area" | "type" | "max", value: string) {
    void navigate({
      to: ".",
      search: (prev) => {
        const next = { ...prev };
        if (value) next[key] = value;
        else delete next[key];
        return next;
      },
      replace: true,
    });
  }

  return (
    <>
      <PageHeader
        title="Browse listings"
        intro="All fictional demonstration listings. Filter by area, home type and annual rent."
      />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid grid-cols-1 gap-4 rounded-2xl bg-background p-4 shadow-card ring-1 ring-border sm:grid-cols-3">
          <label className="text-sm font-medium text-foreground">
            Area
            <select
              className={selectClass}
              value={search.area ?? ""}
              onChange={(e) => update("area", e.target.value)}
            >
              <option value="">All areas</option>
              {AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-foreground">
            Home type
            <select
              className={selectClass}
              value={search.type ?? ""}
              onChange={(e) => update("type", e.target.value)}
            >
              <option value="">All types</option>
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {PROPERTY_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-foreground">
            Maximum annual rent
            <select
              className={selectClass}
              value={max === null ? "" : String(max)}
              onChange={(e) => update("max", e.target.value)}
            >
              <option value="">Any rent</option>
              {RENT_STEPS.map((r) => (
                <option key={r} value={r}>
                  Up to {formatNaira(r)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <h2
          className="mt-6 font-sans text-sm font-normal text-muted-foreground"
          data-testid="result-count"
        >
          {visible.length} of {properties.length} demonstration listings
        </h2>
        {visible.length === 0 ? (
          <p className="mt-6 rounded-2xl bg-background p-6 text-foreground shadow-card ring-1 ring-border">
            No demonstration listing fits these filters. Try a higher rent or another area.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((p, i) => (
              <PropertyCard
                key={p.code}
                property={p}
                priority={i === 0}
                footer={<SaveButton code={p.code} compact />}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
