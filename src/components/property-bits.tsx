import { Link } from "@tanstack/react-router";
import { AlertTriangle, BedDouble, Bus, CheckCircle2, MapPin, ShieldQuestion } from "lucide-react";
import type { ReactNode } from "react";

import type { CostBreakdown } from "@/lib/costs";
import { propertyCosts } from "@/lib/costs";
import {
  DEMO_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
  RISK_FLAG_LABELS,
  formatNaira,
  type Property,
} from "@/lib/domain";
import { propertyImage } from "@/lib/images";
import { cn } from "@/lib/utils";

export function DemoTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "rounded-full bg-gold px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-gold-foreground",
        className,
      )}
    >
      Demo listing
    </span>
  );
}

export function StatusPill({ property }: { property: Property }) {
  if (!property.isAvailable) {
    return (
      <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
        No longer available
      </span>
    );
  }
  if (property.riskFlags.length > 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-danger-soft px-2 py-0.5 text-xs font-semibold text-destructive">
        <AlertTriangle className="size-3" aria-hidden="true" />
        Risk warnings
      </span>
    );
  }
  const reviewed = property.demoStatus === "documents_reviewed";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
        reviewed ? "bg-success-soft text-success" : "bg-warning-soft text-warning",
      )}
    >
      {reviewed ? (
        <CheckCircle2 className="size-3" aria-hidden="true" />
      ) : (
        <ShieldQuestion className="size-3" aria-hidden="true" />
      )}
      {DEMO_STATUS_LABELS[property.demoStatus]}
    </span>
  );
}

export function PropertyCard({
  property,
  footer,
  priority = false,
}: {
  property: Property;
  footer?: ReactNode;
  priority?: boolean;
}) {
  const image = propertyImage(property.imageKeys[0]);
  const costs = propertyCosts(property);
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-border">
      <Link to="/properties/$code" params={{ code: property.code }} className="relative block">
        <img
          src={image.url}
          alt={image.alt}
          width={1200}
          height={900}
          {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
          className="aspect-[4/3] w-full object-cover"
        />
        <DemoTag className="absolute left-3 top-3" />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill property={property} />
          <span className="text-xs text-muted-foreground">{property.code}</span>
        </div>
        <h3 className="text-lg font-semibold leading-snug text-foreground">
          <Link
            to="/properties/$code"
            params={{ code: property.code }}
            className="hover:text-primary"
          >
            {property.title}
          </Link>
        </h3>
        <ul className="space-y-1 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            {property.area}
          </li>
          <li className="flex items-center gap-2">
            <BedDouble className="size-4 shrink-0" aria-hidden="true" />
            {PROPERTY_TYPE_LABELS[property.propertyType]}
          </li>
          <li className="flex items-center gap-2">
            <Bus className="size-4 shrink-0" aria-hidden="true" />
            Transport: {property.transportAccess} (demo rating)
          </li>
        </ul>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-3">
          <div>
            <p className="text-xs text-muted-foreground">Annual rent</p>
            <p className="text-lg font-bold text-foreground">{formatNaira(costs.annualRent)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Total to move in</p>
            <p className="text-sm font-semibold text-primary">{formatNaira(costs.total)}</p>
          </div>
        </div>
        {footer}
      </div>
    </article>
  );
}

export function CostTable({ costs, caption }: { costs: CostBreakdown; caption?: string }) {
  const rows: [string, number][] = [
    ["Annual rent", costs.annualRent],
    ["Agency fee", costs.agencyFee],
    ["Legal fee", costs.legalFee],
    ["Caution deposit (refundable)", costs.cautionDeposit],
    ...costs.otherCharges.map((c): [string, number] => [c.label, c.amount]),
  ];
  return (
    <table className="w-full text-sm">
      {caption ? (
        <caption className="mb-2 text-left text-xs text-muted-foreground">{caption}</caption>
      ) : null}
      <tbody>
        {rows.map(([label, amount]) => (
          <tr key={label} className="border-b border-border">
            <th scope="row" className="py-2 pr-3 text-left font-normal text-muted-foreground">
              {label}
            </th>
            <td className="py-2 text-right font-medium tabular-nums text-foreground">
              {formatNaira(amount)}
            </td>
          </tr>
        ))}
        <tr>
          <th scope="row" className="pt-3 pr-3 text-left font-semibold text-foreground">
            Estimated total to move in
          </th>
          <td className="pt-3 text-right text-lg font-bold tabular-nums text-primary">
            {formatNaira(costs.total)}
          </td>
        </tr>
      </tbody>
    </table>
  );
}

export function RiskFlagList({ flags }: { flags: string[] }) {
  return (
    <ul className="space-y-1.5 text-sm text-foreground">
      {flags.map((flag) => (
        <li key={flag} className="flex gap-2">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
          {RISK_FLAG_LABELS[flag] ?? flag}
        </li>
      ))}
    </ul>
  );
}
