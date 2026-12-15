import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, Check, ShieldCheck } from "lucide-react";

import { AffordabilityCalculator } from "@/components/affordability-calculator";
import { CostTable, DemoTag, RiskFlagList, StatusPill } from "@/components/property-bits";
import { SaveButton } from "@/components/save-button";
import { propertyCosts } from "@/lib/costs";
import {
  DEMO_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
  TRANSPORT_LABELS,
  amenityLabel,
  formatNaira,
} from "@/lib/domain";
import { propertyImage } from "@/lib/images";
import { neighbourhoodsQuery, propertyQuery } from "@/lib/queries";

export const Route = createFileRoute("/properties/$code")({
  staticData: { sitemap: false },
  loader: async ({ context, params }) => {
    const [property] = await Promise.all([
      context.queryClient.ensureQueryData(propertyQuery(params.code)),
      context.queryClient.ensureQueryData(neighbourhoodsQuery),
    ]);
    return property;
  },
  head: ({ loaderData }) => {
    const title = loaderData
      ? `${loaderData.title} in ${loaderData.area} — Rentwell AI demo`
      : "Listing — Rentwell AI";
    const description = loaderData
      ? `Demonstration listing: ${formatNaira(loaderData.annualRent)} a year in ${loaderData.area}. See amenities and the full cost to move in.`
      : "Demonstration listing on Rentwell AI.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: PropertyPage,
  errorComponent: () => (
    <p className="mx-auto max-w-6xl px-4 py-16 text-muted-foreground">
      This listing could not be loaded. Please refresh the page.
    </p>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-2xl font-semibold text-foreground">Listing not found</h1>
      <p className="mt-2 text-muted-foreground">This demonstration listing does not exist.</p>
      <Link
        to="/properties"
        className="mt-4 inline-block font-semibold text-primary hover:underline"
      >
        Browse all listings
      </Link>
    </div>
  ),
});

function PropertyPage() {
  const { code } = Route.useParams();
  const { data: p } = useSuspenseQuery(propertyQuery(code));
  const { data: neighbourhoods } = useSuspenseQuery(neighbourhoodsQuery);
  const costs = propertyCosts(p);
  const area = neighbourhoods.find((n) => n.name === p.area);
  const images = (p.imageKeys.length > 0 ? p.imageKeys : [undefined]).map((k) => propertyImage(k));
  const [main, ...rest] = images;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <Link
        to="/properties"
        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> All listings
      </Link>

      <div className="mt-4 grid gap-3 md:grid-cols-[2fr_1fr]">
        {main ? (
          <div className="relative">
            <img
              src={main.url}
              alt={main.alt}
              width={1200}
              height={900}
              fetchPriority="high"
              className="aspect-[4/3] w-full rounded-2xl object-cover"
            />
            <DemoTag className="absolute left-3 top-3" />
          </div>
        ) : null}
        {rest.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-1">
            {rest.map((img) => (
              <img
                key={img.url}
                src={img.url}
                alt={img.alt}
                width={1200}
                height={900}
                loading="lazy"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            ))}
          </div>
        ) : null}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Photos are AI-generated demonstration images and do not show a real property.
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0 space-y-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill property={p} />
              <span className="text-sm text-muted-foreground">{p.code}</span>
            </div>
            <h1 className="mt-3 text-3xl font-semibold text-foreground">{p.title}</h1>
            <p className="mt-1 text-muted-foreground">
              {PROPERTY_TYPE_LABELS[p.propertyType]} · {p.area}, Calabar
            </p>
            <p className="mt-4 text-foreground">{p.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <SaveButton code={p.code} />
            </div>
          </div>

          {!p.isAvailable ? (
            <div role="status" className="rounded-2xl bg-muted p-4 text-foreground">
              <strong>No longer available.</strong> This demonstration record is marked as already
              let and is never recommended.
            </div>
          ) : null}

          {p.riskFlags.length > 0 ? (
            <section className="rounded-2xl bg-danger-soft p-5">
              <h2 className="flex items-center gap-2 font-sans text-lg font-semibold text-foreground">
                <AlertTriangle className="size-5 text-destructive" aria-hidden="true" /> Rentwell
                Fraud Shield: warning signs
              </h2>
              <div className="mt-3">
                <RiskFlagList flags={p.riskFlags} />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                These are warning signs about a listing, not a judgement about any person. Advisory
                only.
              </p>
            </section>
          ) : null}

          <section>
            <h2 className="text-xl font-semibold text-foreground">Amenities</h2>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-sm text-foreground sm:grid-cols-2">
              {p.amenities.map((a) => (
                <li key={a} className="flex items-center gap-2">
                  <Check className="size-4 shrink-0 text-success" aria-hidden="true" />
                  {amenityLabel(a)}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted-foreground">
              {TRANSPORT_LABELS[p.transportAccess]}
            </p>
          </section>

          <section className="rounded-2xl bg-background p-5 shadow-card ring-1 ring-border">
            <h2 className="flex items-center gap-2 font-sans text-lg font-semibold text-foreground">
              <ShieldCheck className="size-5 text-primary" aria-hidden="true" /> Trust indicators
            </h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Document review</dt>
                <dd className="text-right font-medium text-foreground">
                  {DEMO_STATUS_LABELS[p.demoStatus]}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Physical inspection</dt>
                <dd className="text-right font-medium text-foreground">Not carried out</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Warning signs</dt>
                <dd className="text-right font-medium text-foreground">
                  {p.riskFlags.length === 0 ? "None recorded" : `${p.riskFlags.length} recorded`}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">
              This is a fictional demonstration record. Statuses are simulated to show how the
              feature works; no property here has been physically verified.
            </p>
          </section>

          {area ? (
            <section>
              <h2 className="text-xl font-semibold text-foreground">About {area.name}</h2>
              <p className="mt-2 text-foreground">{area.demoSummary}</p>
              <Link
                to="/neighbourhoods"
                className="mt-2 inline-block text-sm font-semibold text-primary hover:underline"
              >
                Explore neighbourhoods
              </Link>
            </section>
          ) : null}
        </div>

        <aside className="h-fit rounded-2xl bg-background p-5 shadow-card ring-1 ring-border lg:sticky lg:top-28">
          <h2 className="font-sans text-lg font-semibold text-foreground">Cost to move in</h2>
          <div className="mt-3">
            <CostTable costs={costs} />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Calculated from the listing's recorded charges with plain arithmetic, not by AI.
          </p>
        </aside>
      </div>

      <section className="mt-10 rounded-2xl bg-background p-5 shadow-card ring-1 ring-border md:p-6">
        <h2 className="text-xl font-semibold text-foreground">Can I afford this home?</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Charges are filled in from this listing. Add any other costs and the money you have
          available.
        </p>
        <div className="mt-5">
          <AffordabilityCalculator
            key={p.code}
            initial={{
              annualRent: costs.annualRent,
              agencyFee: costs.agencyFee,
              legalFee: costs.legalFee,
              cautionDeposit: costs.cautionDeposit,
              otherCosts: costs.otherTotal,
              budget: 0,
            }}
          />
        </div>
      </section>
    </div>
  );
}
