import { createFileRoute } from "@tanstack/react-router";

import { AffordabilityCalculator } from "@/components/affordability-calculator";
import { PageHeader } from "@/components/site-chrome";

export const Route = createFileRoute("/affordability")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Rent calculator: the real cost to move in — Rentwell AI" },
      {
        name: "description",
        content:
          "Add rent, agency fee, legal fee, caution deposit and other costs to see the real amount you need, and whether your budget covers it.",
      },
      { property: "og:title", content: "Rent calculator: the real cost to move in — Rentwell AI" },
      {
        property: "og:description",
        content: "See the real amount you need to move in, and whether your budget covers it.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AffordabilityPage,
});

function AffordabilityPage() {
  return (
    <>
      <PageHeader
        title="Calculate my rent"
        intro="The advertised rent is rarely the full story. Add every charge to see what you really need before you commit."
      />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="rounded-2xl bg-background p-5 shadow-card ring-1 ring-border md:p-6">
          <AffordabilityCalculator
            initial={{
              annualRent: 350_000,
              agencyFee: 35_000,
              legalFee: 35_000,
              cautionDeposit: 30_000,
              otherCosts: 20_000,
              budget: 450_000,
            }}
          />
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          The figures above are an example. Replace them with the amounts you have been quoted. This
          calculator is free to use as often as you like.
        </p>
      </div>
    </>
  );
}
