import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Check, Info, Loader2, Sparkles, Wrench, X } from "lucide-react";
import { useEffect, useState } from "react";

import { PropertyCard, RiskFlagList } from "@/components/property-bits";
import { SaveButton } from "@/components/save-button";
import { SearchBox } from "@/components/search-box";
import { PageHeader } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";
import { AMENITY_LABELS, PROPERTY_TYPE_LABELS, formatNaira, type Requirements } from "@/lib/domain";
import type { Match } from "@/lib/matching";
import { searchHomes } from "@/lib/properties.functions";
import { cacheSearch, readCachedSearch } from "@/lib/search-cache";
import { textParams } from "@/lib/search-params";

export const Route = createFileRoute("/search")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>) => textParams(search, ["q"]),
  head: () => ({
    meta: [
      { title: "Your home matches — Rentwell AI" },
      {
        name: "description",
        content:
          "Homes matched to your request, with clear reasons, unmet requirements and full move-in costs.",
      },
      { property: "og:title", content: "Your home matches — Rentwell AI" },
      {
        property: "og:description",
        content: "Homes matched to your request, with clear reasons and full move-in costs.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SearchPage,
});

const FALLBACK_TEXT = {
  ai_unavailable:
    "The AI assistant could not be used for this request, so your request was read with simple keyword rules instead.",
  ai_timeout:
    "The AI assistant took too long to answer, so your request was read with simple keyword rules instead. Search again in a moment to use the AI assistant.",
  burst_limit:
    "Many AI searches came from your network in the last minute, so this one was read with simple keyword rules instead. The AI assistant will be available again in about a minute.",
  visitor_limit:
    "You have reached today's limit for AI requests, so your request was read with simple keyword rules instead.",
  platform_limit:
    "Today's AI requests for this demonstration are used up, so your request was read with simple keyword rules instead.",
} as const;

function understood(req: Requirements): string[] {
  const chips: string[] = [];
  if (req.budget !== null) {
    chips.push(
      `Budget: ${formatNaira(req.budget)} ${req.budgetScope === "total_upfront" ? "total to move in" : "annual rent"}`,
    );
  }
  for (const t of req.propertyTypes) chips.push(PROPERTY_TYPE_LABELS[t]);
  for (const a of req.areas) chips.push(a);
  if (req.nearUniversity) chips.push("Near the University of Calabar");
  if (req.transportImportant) chips.push("Easy transport");
  for (const a of req.amenities) chips.push(AMENITY_LABELS[a]);
  if (req.outsideKnownAreas) chips.push("A place outside the demonstration areas");
  if (req.unrecordedFeature) chips.push("A feature not held in the listing records");
  return chips;
}

/** The server stops waiting for the AI well before this; it only guards against a lost connection. */
const SEARCH_GIVE_UP_MS = 30_000;
const SLOW_NOTICE_MS = 6_000;

function Searching() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), SLOW_NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-2xl bg-background p-6 shadow-card ring-1 ring-border"
    >
      <Loader2 className="size-5 shrink-0 animate-spin text-primary" aria-hidden="true" />
      <div>
        <p className="text-foreground">
          Reading your request and checking the demonstration listings…
        </p>
        {slow ? (
          <p className="mt-1 text-sm text-muted-foreground">
            The AI assistant is slower than usual. If it does not answer shortly, basic search will
            take over automatically.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function MatchCard({
  match,
  rank,
  selected,
  onSelect,
}: {
  match: Match;
  rank: number;
  selected: boolean;
  onSelect: (on: boolean) => void;
}) {
  const p = match.property;
  return (
    <li
      data-testid="match"
      className="grid gap-5 rounded-2xl bg-background p-4 shadow-card ring-1 ring-border md:grid-cols-[280px_1fr]"
    >
      <PropertyCard property={p} priority={rank === 1} />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground">
            #{rank} · {match.score}% of your requirements
          </span>
          {match.withinBudget === true ? (
            <span className="rounded-full bg-success-soft px-3 py-1 text-sm font-semibold text-success">
              Within budget
            </span>
          ) : match.withinBudget === false ? (
            <span className="rounded-full bg-danger-soft px-3 py-1 text-sm font-semibold text-destructive">
              Over budget
            </span>
          ) : null}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <h4 className="text-sm font-semibold text-foreground">Requirements met</h4>
            {match.met.length > 0 ? (
              <ul className="mt-2 space-y-1.5 text-sm text-foreground">
                {match.met.map((line) => (
                  <li key={line} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                    {line}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                None of your stated requirements.
              </p>
            )}
          </div>
          <div>
            <h4 className="text-sm font-semibold text-foreground">Requirements not met</h4>
            {match.unmet.length > 0 ? (
              <ul className="mt-2 space-y-1.5 text-sm text-foreground">
                {match.unmet.map((line) => (
                  <li key={line} className="flex gap-2">
                    <X className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                    {line}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                Nothing — it meets everything you asked for.
              </p>
            )}
          </div>
        </div>

        {match.limitations.length > 0 ? (
          <div className="mt-4 rounded-xl bg-warning-soft p-3">
            <h4 className="text-sm font-semibold text-foreground">Things to know</h4>
            <ul className="mt-1.5 space-y-1 text-sm text-foreground">
              {match.limitations.map((line) => (
                <li key={line} className="flex gap-2">
                  <Info className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button asChild>
            <Link to="/properties/$code" params={{ code: p.code }}>
              View details and costs
            </Link>
          </Button>
          <SaveButton code={p.code} />
          <label className="ml-1 flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={selected}
              onChange={(e) => onSelect(e.target.checked)}
            />
            Compare
          </label>
        </div>
      </div>
    </li>
  );
}

function Results({ query }: { query: string }) {
  const search = useServerFn(searchHomes);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["search", query],
    queryFn: async () => {
      // A reload or back-navigation reuses the earlier answer instead of spending another AI request.
      const cached = readCachedSearch(query);
      if (cached) return cached;
      let timer: number | undefined;
      const giveUp = new Promise<never>((_, reject) => {
        timer = window.setTimeout(
          () => reject(new Error("The search did not finish in time")),
          SEARCH_GIVE_UP_MS,
        );
      });
      const result = await Promise.race([search({ data: { query } }), giveUp]).finally(() =>
        window.clearTimeout(timer),
      );
      cacheSearch(query, result);
      return result;
    },
    staleTime: Infinity,
    gcTime: 30 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const [compare, setCompare] = useState<string[]>([]);

  if (isPending) return <Searching />;
  if (isError) {
    return (
      <div role="alert" className="rounded-2xl bg-danger-soft p-6">
        <p className="font-semibold text-foreground">The search could not be completed.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Your request is still in the box above. Please try again, or browse all listings instead.
        </p>
        <div className="mt-4 flex gap-2">
          <Button onClick={() => void refetch()}>Try again</Button>
          <Button asChild variant="outline">
            <Link to="/properties">Browse listings</Link>
          </Button>
        </div>
      </div>
    );
  }

  const chips = understood(data.requirements);

  return (
    <div className="space-y-6">
      {data.mode === "ai" ? (
        <p
          data-testid="search-mode"
          className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-sm font-medium text-primary"
        >
          <Sparkles className="size-4" aria-hidden="true" />
          AI assistant read your request
        </p>
      ) : (
        <div
          data-testid="search-mode"
          role="status"
          className="flex gap-3 rounded-2xl bg-warning-soft p-4"
        >
          <Wrench className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" />
          <div>
            <p className="font-semibold text-foreground">Basic search mode</p>
            <p className="text-sm text-foreground">
              {FALLBACK_TEXT[data.fallbackReason ?? "ai_unavailable"]} Matching and costs work
              exactly the same.
            </p>
          </div>
        </div>
      )}

      {!data.isHousingRequest ? (
        <div className="rounded-2xl bg-background p-6 shadow-card ring-1 ring-border">
          <p className="font-semibold text-foreground">
            That does not look like a housing request.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Rentwell AI only helps with finding a home to rent. Describe the home, area and budget
            you have in mind.
          </p>
        </div>
      ) : (
        <>
          <section
            aria-label="What we understood"
            className="rounded-2xl bg-background p-5 shadow-card ring-1 ring-border"
          >
            <h2 className="font-sans text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              What we understood
            </h2>
            {chips.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {chips.map((chip) => (
                  <li
                    key={chip}
                    className="rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground"
                  >
                    {chip}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                No budget, area or home type was found in your request. Add a little more detail,
                for example “self-contained in Marian under ₦400,000”.
              </p>
            )}
          </section>

          {data.aiSummary ? (
            <section
              aria-label="AI explanation"
              className="rounded-2xl border border-primary/20 bg-secondary p-5"
            >
              <h2 className="flex items-center gap-2 font-sans text-sm font-semibold uppercase tracking-wide text-primary">
                <Sparkles className="size-4" aria-hidden="true" />
                AI-written explanation
              </h2>
              <p
                data-testid="ai-summary"
                className="mt-2 text-base leading-relaxed text-foreground"
              >
                {data.aiSummary}
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                Written by AI from the database records below. Prices, fees and match details on
                this page come straight from the database and fixed rules, not from AI.
              </p>
            </section>
          ) : null}

          {!data.hasFullMatch && data.recommended.length > 0 ? (
            <div role="status" className="flex gap-3 rounded-2xl bg-warning-soft p-4">
              <Info className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" />
              <p className="text-sm text-foreground">
                <strong>No demonstration listing meets every requirement.</strong> These are the
                closest options, with what each one is missing.
              </p>
            </div>
          ) : null}

          {!data.hasCriteria ? (
            <Button asChild variant="outline">
              <Link to="/properties">Browse all demonstration listings</Link>
            </Button>
          ) : data.recommended.length === 0 ? (
            <div className="rounded-2xl bg-background p-6 shadow-card ring-1 ring-border">
              <p className="font-semibold text-foreground">
                No suitable demonstration listing was found.
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try a higher budget, a different area or fewer requirements.
              </p>
            </div>
          ) : (
            <section aria-label="Recommended homes">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-semibold text-foreground">Recommended homes</h2>
                {compare.length >= 2 ? (
                  <Button asChild variant="secondary">
                    <Link to="/compare" search={{ codes: compare.join(",") }}>
                      Compare {compare.length} selected
                    </Link>
                  </Button>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Tick “Compare” on two or three homes to see them side by side.
                  </p>
                )}
              </div>
              <ol className="mt-4 space-y-5">
                {data.recommended.map((match, index) => (
                  <MatchCard
                    key={match.property.code}
                    match={match}
                    rank={index + 1}
                    selected={compare.includes(match.property.code)}
                    onSelect={(on) =>
                      setCompare((current) =>
                        on
                          ? [...current, match.property.code].slice(-3)
                          : current.filter((c) => c !== match.property.code),
                      )
                    }
                  />
                ))}
              </ol>
            </section>
          )}

          {data.cautions.length > 0 ? (
            <section
              aria-label="Listings not recommended"
              className="rounded-2xl bg-danger-soft p-5"
            >
              <h2 className="flex items-center gap-2 font-sans text-lg font-semibold text-foreground">
                <AlertTriangle className="size-5 text-destructive" aria-hidden="true" />
                Fits on paper, but not recommended
              </h2>
              <p className="mt-1 text-sm text-foreground">
                Rentwell Fraud Shield found warning signs on these demonstration listings, so they
                were left out of your recommendations.
              </p>
              <ul className="mt-4 space-y-4">
                {data.cautions.map((match) => (
                  <li key={match.property.code} className="rounded-xl bg-background p-4">
                    <Link
                      to="/properties/$code"
                      params={{ code: match.property.code }}
                      className="font-semibold text-foreground hover:text-primary"
                    >
                      {match.property.title} · {formatNaira(match.costs.annualRent)} a year
                    </Link>
                    <div className="mt-2">
                      <RiskFlagList flags={match.property.riskFlags} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}

function SearchPage() {
  const { q } = Route.useSearch();
  const query = (q ?? "").trim().slice(0, 600);
  return (
    <>
      <PageHeader
        title="Your home matches"
        intro="Every recommendation comes from the demonstration listings and shows what it meets, what it misses and what it really costs."
      />
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <SearchBox key={query} initial={query} />
        {query.length >= 3 ? (
          <Results query={query} />
        ) : (
          <p className="text-muted-foreground">Describe the home you need above to see matches.</p>
        )}
      </div>
    </>
  );
}
