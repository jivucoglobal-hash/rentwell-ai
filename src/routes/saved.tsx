import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { PropertyCard } from "@/components/property-bits";
import { SaveButton } from "@/components/save-button";
import { PageHeader } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";
import { propertiesQuery, savedQuery } from "@/lib/queries";

export const Route = createFileRoute("/saved")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Saved homes — Rentwell AI" },
      {
        name: "description",
        content: "The demonstration listings you have saved, ready to compare.",
      },
      { property: "og:title", content: "Saved homes — Rentwell AI" },
      {
        property: "og:description",
        content: "The demonstration listings you have saved, ready to compare.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(propertiesQuery),
  component: SavedPage,
  errorComponent: () => (
    <p className="mx-auto max-w-6xl px-4 py-16 text-muted-foreground">
      Saved homes could not be loaded. Please refresh the page.
    </p>
  ),
  notFoundComponent: () => <p className="mx-auto max-w-6xl px-4 py-16">Page not found.</p>,
});

function SavedPage() {
  const { data: properties } = useSuspenseQuery(propertiesQuery);
  const { data: codes, isPending } = useQuery(savedQuery);
  const [compare, setCompare] = useState<string[]>([]);
  const saved = properties.filter((p) => codes?.includes(p.code));
  const picked = compare.filter((c) => codes?.includes(c));

  return (
    <>
      <PageHeader
        title="Saved homes"
        intro="Homes you saved on this device's browser. No account is needed for this demonstration."
      />
      <div className="mx-auto max-w-6xl px-4 py-8">
        {isPending ? (
          <p role="status" className="text-muted-foreground">
            Loading your saved homes…
          </p>
        ) : saved.length === 0 ? (
          <div className="rounded-2xl bg-background p-6 shadow-card ring-1 ring-border">
            <p className="font-semibold text-foreground">You have not saved any homes yet.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Tap “Save” on any listing to keep it here.
            </p>
            <Button asChild className="mt-4">
              <Link to="/properties">Browse listings</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">{saved.length} saved</p>
              {picked.length >= 2 ? (
                <Button asChild>
                  <Link to="/compare" search={{ codes: picked.join(",") }}>
                    Compare {picked.length} selected
                  </Link>
                </Button>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Tick two or three homes to compare them.
                </p>
              )}
            </div>
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {saved.map((p) => (
                <PropertyCard
                  key={p.code}
                  property={p}
                  footer={
                    <div className="flex items-center justify-between gap-2">
                      <SaveButton code={p.code} compact />
                      <label className="flex items-center gap-2 text-sm text-foreground">
                        <input
                          type="checkbox"
                          className="size-4 accent-primary"
                          checked={picked.includes(p.code)}
                          onChange={(e) =>
                            setCompare((cur) =>
                              e.target.checked
                                ? [...cur, p.code].slice(-3)
                                : cur.filter((c) => c !== p.code),
                            )
                          }
                        />
                        Compare
                      </label>
                    </div>
                  }
                />
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
