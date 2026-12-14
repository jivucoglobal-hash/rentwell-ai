import { queryOptions } from "@tanstack/react-query";

import {
  getProperty,
  getSavedCodes,
  listNeighbourhoods,
  listProperties,
} from "./properties.functions";

const FIVE_MINUTES = 5 * 60 * 1000;

export const propertiesQuery = queryOptions({
  queryKey: ["properties"],
  queryFn: () => listProperties(),
  staleTime: FIVE_MINUTES,
});

export const propertyQuery = (code: string) =>
  queryOptions({
    queryKey: ["property", code],
    queryFn: () => getProperty({ data: { code } }),
    staleTime: FIVE_MINUTES,
  });

export const neighbourhoodsQuery = queryOptions({
  queryKey: ["neighbourhoods"],
  queryFn: () => listNeighbourhoods(),
  staleTime: FIVE_MINUTES,
});

export const savedQuery = queryOptions({
  queryKey: ["saved"],
  queryFn: () => getSavedCodes(),
  staleTime: 30_000,
});
