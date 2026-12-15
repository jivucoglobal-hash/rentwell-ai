import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

// Rule: a hand-typed address never breaks a page. The router reads `?q=12345` as a number.
describe("Hand-typed page addresses", () => {
  function searchFor(address: string) {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const [pathname = "/", query = ""] = address.split("?");
    // The same reading the router gives the address bar: `q=12345` arrives as a number.
    const typed = router.options.parseSearch(`?${query}`);
    return router.matchRoutes(pathname, typed).at(-1)?.search;
  }

  it("reads a number-only search request as the text that was typed", () => {
    expect(searchFor("/search?q=12345")).toMatchObject({ q: "12345" });
  });

  it("reads a number-only rent filter and compare list as text", () => {
    expect(searchFor("/properties?max=150000")).toMatchObject({ max: "150000" });
    expect(searchFor("/compare?codes=123")).toMatchObject({ codes: "123" });
  });

  it("treats a malformed value as not given instead of failing", () => {
    expect(searchFor('/search?q={"a":1}')).toEqual({ q: undefined });
    expect(searchFor("/search?q=")).toEqual({ q: undefined });
    expect(searchFor("/properties?area=[1,2]&type=true")).toEqual({
      area: undefined,
      type: "true",
      max: undefined,
    });
  });
});
