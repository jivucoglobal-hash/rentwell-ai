import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { fetchNeighbourhoods, fetchProperties, fetchProperty } from "./properties.server";
import { listSavedCodes, setSaved } from "./saved.server";
import { runSearch } from "./search.server";

const codeSchema = z.string().regex(/^RW-DEMO-\d{3}$/);

export const listProperties = createServerFn({ method: "GET" }).handler(async () =>
  fetchProperties(),
);

export const getProperty = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ code: z.string().max(20) }).parse(d))
  .handler(async ({ data }) => {
    if (!codeSchema.safeParse(data.code).success) throw notFound();
    const property = await fetchProperty(data.code);
    if (!property) throw notFound();
    return property;
  });

export const listNeighbourhoods = createServerFn({ method: "GET" }).handler(async () =>
  fetchNeighbourhoods(),
);

export const searchHomes = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ query: z.string().trim().min(3).max(600) }).parse(d))
  .handler(async ({ data }) => runSearch(data.query));

export const getSavedCodes = createServerFn({ method: "GET" }).handler(async () =>
  listSavedCodes(),
);

export const toggleSaved = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ code: codeSchema, saved: z.boolean() }).parse(d))
  .handler(async ({ data }) => setSaved(data.code, data.saved));
