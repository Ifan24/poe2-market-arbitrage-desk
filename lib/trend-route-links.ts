import { getLocaleRoute, type Locale } from "./locale.ts";
import { BASE_CURRENCIES } from "./market-snapshot.mjs";

const currencyIds = new Set(BASE_CURRENCIES.map(({ id }) => id));

export function isPossibleTrendRouteKey(key: string) {
  const parts = key.split("|");
  const [target, buy, sell] = parts;
  // Both providers slug new targets independently of the daily baseline.
  // A slug truncated at 72 characters can end in a hyphen.
  return parts.length === 3 &&
    /^target-[a-z0-9][a-z0-9-]{0,71}$/.test(target) &&
    currencyIds.has(buy) && currencyIds.has(sell) && buy !== sell;
}

export function encodeTrendRouteKey(routeKey: string) {
  return encodeURIComponent(routeKey);
}

export function decodeTrendRouteKey(routeKeySlug: string) {
  try {
    return decodeURIComponent(routeKeySlug);
  } catch {
    return "";
  }
}

export function getTrendRouteHref(locale: Locale, routeKey: string) {
  return `/${getLocaleRoute(locale)}/routes/${encodeTrendRouteKey(routeKey)}`;
}
