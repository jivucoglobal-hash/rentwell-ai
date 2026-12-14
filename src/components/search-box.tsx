import { useNavigate } from "@tanstack/react-router";
import { Search, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";

export const EXAMPLE_REQUESTS = [
  "I am a student at the University of Calabar. I need a self-contained apartment within ₦350,000 annually, in a location with convenient transportation.",
  "Abeg, I dey find self-con for Calabar South. My budget na 250k and I need water for the compound.",
  "Two-bedroom flat in Marian or State Housing with parking, around ₦900,000 a year.",
];

export function SearchBox({
  initial = "",
  autoFocus = false,
}: {
  initial?: string;
  autoFocus?: boolean;
}) {
  const [value, setValue] = useState(initial);
  const navigate = useNavigate();
  const trimmed = value.trim();

  function submit(event: FormEvent) {
    event.preventDefault();
    if (trimmed.length < 3) return;
    void navigate({ to: "/search", search: { q: trimmed } });
  }

  return (
    <form onSubmit={submit} className="rounded-2xl bg-card p-3 shadow-card ring-1 ring-border">
      <label
        htmlFor="housing-request"
        className="flex items-center gap-2 px-2 pt-1 text-sm font-semibold text-foreground"
      >
        <Sparkles className="size-4 text-primary" aria-hidden="true" />
        Describe the home you need, in English or Pidgin
      </label>
      <textarea
        id="housing-request"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        maxLength={600}
        rows={3}
        autoFocus={autoFocus}
        placeholder="For example: a self-contained near UNICAL, not more than ₦350,000 a year, with easy transport"
        className="mt-2 w-full resize-none rounded-xl border border-input bg-background px-3 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      />
      <div className="mt-2 flex items-center justify-between gap-3 px-1">
        <span className="text-xs text-muted-foreground">{value.length}/600</span>
        <Button type="submit" size="lg" disabled={trimmed.length < 3}>
          <Search aria-hidden="true" />
          Find my home
        </Button>
      </div>
    </form>
  );
}
