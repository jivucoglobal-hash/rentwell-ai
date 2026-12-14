import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Heart } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { toggleSaved } from "@/lib/properties.functions";
import { savedQuery } from "@/lib/queries";

export function SaveButton({ code, compact = false }: { code: string; compact?: boolean }) {
  const queryClient = useQueryClient();
  const { data: saved = [] } = useQuery(savedQuery);
  const isSaved = saved.includes(code);
  const toggle = useServerFn(toggleSaved);
  const mutation = useMutation({
    mutationFn: (next: boolean) => toggle({ data: { code, saved: next } }),
    onSuccess: (codes, next) => {
      queryClient.setQueryData(savedQuery.queryKey, codes);
      toast.success(next ? "Saved to your list" : "Removed from your list");
    },
    onError: () => toast.error("Could not update your saved list. Please try again."),
  });

  return (
    <Button
      type="button"
      variant={isSaved ? "secondary" : "outline"}
      size={compact ? "sm" : "default"}
      aria-pressed={isSaved}
      disabled={mutation.isPending}
      onClick={() => mutation.mutate(!isSaved)}
    >
      <Heart className={isSaved ? "fill-primary text-primary" : ""} aria-hidden="true" />
      {isSaved ? "Saved" : "Save"}
    </Button>
  );
}
