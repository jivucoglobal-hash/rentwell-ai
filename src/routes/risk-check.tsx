import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/site-chrome";
import { Input } from "@/components/ui/input";
import { AREAS, PROPERTY_TYPES, PROPERTY_TYPE_LABELS, type PropertyType } from "@/lib/domain";
import { propertiesQuery } from "@/lib/queries";
import { WARNING_SIGNS, assessRisk, type WarningSignId } from "@/lib/risk";

export const Route = createFileRoute("/risk-check")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Rentwell Fraud Shield: check rental risk — Rentwell AI" },
      {
        name: "description",
        content:
          "Tick the warning signs you have noticed and compare a quoted rent with demonstration listings before you pay anyone.",
      },
      { property: "og:title", content: "Rentwell Fraud Shield: check rental risk — Rentwell AI" },
      {
        property: "og:description",
        content: "Spot common rental warning signs before you pay anyone.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(propertiesQuery),
  component: RiskCheckPage,
  errorComponent: () => (
    <p className="mx-auto max-w-6xl px-4 py-16 text-muted-foreground">
      The risk check could not be loaded. Please refresh the page.
    </p>
  ),
  notFoundComponent: () => <p className="mx-auto max-w-6xl px-4 py-16">Page not found.</p>,
});

const LEVELS = {
  none_selected: {
    title: "No warning signs selected",
    tone: "bg-secondary",
    text: "Tick anything you have noticed. Having no warning signs does not prove an offer is genuine.",
  },
  some_caution: {
    title: "Some caution advised",
    tone: "bg-warning-soft",
    text: "At least one warning sign is present. Ask more questions before you pay anything.",
  },
  high_caution: {
    title: "High caution advised",
    tone: "bg-danger-soft",
    text: "Several strong warning signs are present. Do not pay until they are resolved.",
  },
} as const;

const STEPS = [
  "See the property in person, inside and out, before paying anything.",
  "Ask for proof that the person is the owner or is authorised to let it.",
  "Pay into a traceable account and collect a signed receipt.",
  "Read and sign a written tenancy agreement before you move in.",
];

const selectClass =
  "mt-1.5 h-11 w-full rounded-md border border-input bg-background px-3 text-base text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

function RiskCheckPage() {
  const { data: properties } = useSuspenseQuery(propertiesQuery);
  const [signs, setSigns] = useState<WarningSignId[]>([]);
  const [rent, setRent] = useState(0);
  const [area, setArea] = useState("");
  const [type, setType] = useState<PropertyType | "">("");

  const result = assessRisk(
    { signs, quotedRent: rent, area: area || null, propertyType: type || null },
    properties,
  );
  const level = LEVELS[result.level];

  return (
    <>
      <PageHeader
        title="Check rental risk"
        intro="Rentwell Fraud Shield looks for common warning signs in a rental offer. It is guidance only and never judges a person."
      />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          <fieldset className="rounded-2xl bg-background p-5 shadow-card ring-1 ring-border">
            <legend className="px-1 font-sans text-lg font-semibold text-foreground">
              What have you noticed?
            </legend>
            <ul className="mt-2 space-y-1">
              {WARNING_SIGNS.map((sign) => (
                <li key={sign.id}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-lg p-2.5 text-foreground hover:bg-accent">
                    <input
                      type="checkbox"
                      className="mt-1 size-4 shrink-0 accent-primary"
                      checked={signs.includes(sign.id)}
                      onChange={(e) =>
                        setSigns((cur) =>
                          e.target.checked ? [...cur, sign.id] : cur.filter((s) => s !== sign.id),
                        )
                      }
                    />
                    {sign.label}
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>

          <div className="rounded-2xl bg-background p-5 shadow-card ring-1 ring-border">
            <h2 className="font-sans text-lg font-semibold text-foreground">
              Compare the quoted rent (optional)
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Compared only against the fictional demonstration listings in this app, not against
              real market prices.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="text-sm font-medium text-foreground">
                Area
                <select
                  className={selectClass}
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                >
                  <option value="">Choose area</option>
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
                  value={type}
                  onChange={(e) => setType(e.target.value as PropertyType | "")}
                >
                  <option value="">Choose type</option>
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {PROPERTY_TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-medium text-foreground">
                Quoted annual rent (₦)
                <Input
                  inputMode="numeric"
                  className="mt-1.5 h-11 text-base tabular-nums"
                  placeholder="0"
                  value={rent === 0 ? "" : rent.toLocaleString("en-NG")}
                  onChange={(e) =>
                    setRent(
                      Math.min(Number(e.target.value.replace(/[^\d]/g, "")) || 0, 999_999_999),
                    )
                  }
                />
              </label>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div
            data-testid="risk-result"
            aria-live="polite"
            className={`rounded-2xl p-5 ${level.tone}`}
          >
            <div className="flex items-center gap-2">
              {result.level === "none_selected" ? (
                <ShieldCheck className="size-6 text-primary" aria-hidden="true" />
              ) : (
                <ShieldAlert className="size-6 text-destructive" aria-hidden="true" />
              )}
              <h2 className="font-sans text-xl font-semibold text-foreground">{level.title}</h2>
            </div>
            <p className="mt-2 text-foreground">{level.text}</p>
            {result.reasons.length > 0 ? (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-foreground">
                {result.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            ) : null}
            {result.priceNote ? (
              <p className="mt-3 text-sm text-foreground">{result.priceNote}</p>
            ) : null}
            <p className="mt-4 text-xs text-muted-foreground">
              Rule-based guidance, not AI and not legal advice. It assesses the offer, not any
              individual.
            </p>
          </div>
          <div className="rounded-2xl bg-background p-5 shadow-card ring-1 ring-border">
            <h2 className="font-sans text-lg font-semibold text-foreground">Before you pay</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-foreground">
              {STEPS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </>
  );
}
