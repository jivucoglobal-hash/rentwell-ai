import { CheckCircle2, CircleAlert } from "lucide-react";
import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { compareToBudget, computeCosts } from "@/lib/costs";
import { formatNaira } from "@/lib/domain";

export type CalculatorValues = {
  annualRent: number;
  agencyFee: number;
  legalFee: number;
  cautionDeposit: number;
  otherCosts: number;
  budget: number;
};

const FIELDS: { key: keyof CalculatorValues; label: string; hint?: string }[] = [
  { key: "annualRent", label: "Annual rent" },
  { key: "agencyFee", label: "Agency fee" },
  { key: "legalFee", label: "Legal fee" },
  { key: "cautionDeposit", label: "Caution deposit" },
  { key: "otherCosts", label: "Other costs", hint: "Service charge, moving, repairs" },
  { key: "budget", label: "Money I have available" },
];

function digits(value: string): number {
  const n = Number(value.replace(/[^\d]/g, ""));
  return Number.isFinite(n) ? Math.min(n, 999_999_999) : 0;
}

export function AffordabilityCalculator({ initial }: { initial: CalculatorValues }) {
  const [values, setValues] = useState(initial);
  const costs = computeCosts({
    annualRent: values.annualRent,
    agencyFee: values.agencyFee,
    legalFee: values.legalFee,
    cautionDeposit: values.cautionDeposit,
    otherCharges: [{ label: "Other costs", amount: values.otherCosts }],
  });
  const result = values.budget > 0 ? compareToBudget(costs.total, values.budget) : null;
  const fees = costs.total - costs.annualRent;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <div key={field.key} className={field.key === "budget" ? "sm:col-span-2" : ""}>
            <Label htmlFor={`calc-${field.key}`}>{field.label} (₦)</Label>
            <Input
              id={`calc-${field.key}`}
              inputMode="numeric"
              className="mt-1.5 h-11 text-base tabular-nums"
              value={values[field.key] === 0 ? "" : values[field.key].toLocaleString("en-NG")}
              placeholder="0"
              onChange={(e) => setValues((v) => ({ ...v, [field.key]: digits(e.target.value) }))}
            />
            {field.hint ? <p className="mt-1 text-xs text-muted-foreground">{field.hint}</p> : null}
          </div>
        ))}
      </div>
      <div className="rounded-2xl bg-secondary p-5" aria-live="polite">
        <p className="text-sm text-muted-foreground">Estimated total to move in</p>
        <p data-testid="calc-total" className="font-display text-4xl font-semibold text-foreground">
          {formatNaira(costs.total)}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          That is {formatNaira(fees)} on top of the rent itself.
        </p>
        {result ? (
          <div
            data-testid="calc-result"
            className={
              "mt-5 flex gap-3 rounded-xl p-4 " +
              (result.status === "shortfall" ? "bg-danger-soft" : "bg-success-soft")
            }
          >
            {result.status === "shortfall" ? (
              <CircleAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
            )}
            <div>
              <p className="font-semibold text-foreground">
                {result.status === "shortfall"
                  ? `You are ${formatNaira(-result.difference)} short`
                  : result.status === "exact"
                    ? "This matches your budget exactly"
                    : `Within budget, with ${formatNaira(result.difference)} left over`}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {result.status === "shortfall"
                  ? `The total of ${formatNaira(result.total)} is more than the ${formatNaira(result.budget)} you have available.`
                  : `The total of ${formatNaira(result.total)} fits within the ${formatNaira(result.budget)} you have available.`}
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-5 text-sm text-muted-foreground">
            Enter the money you have available to see whether it covers the full cost.
          </p>
        )}
        <p className="mt-4 text-xs text-muted-foreground">
          Calculated with plain arithmetic, not by AI. Guidance only, not financial advice.
        </p>
      </div>
    </div>
  );
}
