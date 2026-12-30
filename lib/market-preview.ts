import { getBestRoutesByTarget } from "./dashboard-model.ts";
import type { Locale } from "./locale.ts";
import { getStoreValuePrices } from "./market-appreciation-index.ts";
import { toMarketDataShell, type MarketData } from "./market-data.ts";
import { formatDate, formatItemName, formatNumber, formatPercent, UI_TEXT } from "./market-locale.ts";
import { getTrendRouteHref } from "./trend-route-links.ts";

const PREVIEW_LIMIT = 40;

type PreviewRow = {
  id: string;
  name: string;
  href?: string;
  values: string[];
};

export type MarketPreview = {
  league?: string;
  importedAt: string;
  timeLabel: string;
  title: string;
  description: string;
  heading: string;
  columns: string[];
  rows: PreviewRow[];
};

export type MarketPageData = MarketData & { preview?: MarketPreview };

// Serialize only the visible, localized cells. The live bundle replaces the
// entire shell, so these prices never participate in live calculations.
export function toMarketPreview(data: MarketData, locale: Locale, page: "home" | "trends" | "store-value"): MarketPageData {
  const shell = toMarketDataShell(data);
  const t = UI_TEXT[locale];
  const importedAt = data.state.importedAt || data.generatedAt;
  if (!importedAt) {
    return shell;
  }
  const context = { league: data.league, importedAt, timeLabel: formatDate(importedAt, locale, t, "UTC") };
  const price = (value: number, name: string) =>
    `${formatNumber(value, 3, locale)} ${formatItemName({ name }, locale)}`;
  const liquidity = (volume: number, stock: number) => [formatNumber(volume, 0, locale), formatNumber(stock, 0, locale)];

  if (page === "store-value") {
    return {
      ...shell,
      preview: {
        ...context,
        title: t.storeValue,
        description: t.appreciationSignalsDescription,
        heading: t.marketOverview,
        columns: [t.target, formatItemName({ name: "Divine Orb" }, locale), t.volumeTradedEstimate, t.stock],
        rows: getStoreValuePrices(data.state).slice(0, PREVIEW_LIMIT).map((asset) => ({
          id: asset.itemId,
          name: formatItemName(asset, locale),
          values: [formatNumber(asset.priceDivine, 3, locale), ...liquidity(asset.volume, asset.stock)]
        }))
      }
    };
  }

  return {
    ...shell,
    preview: {
      ...context,
      title: page === "home" ? t.marketArbitrageDesk : t.trends,
      description: page === "home" ? t.landingHelperDescription : t.opportunityFocusDescription,
      heading: t.bestRoutePerTarget,
      columns: [t.target, t.buyPrice, t.sellPrice, t.roi, t.volumeTradedEstimate, t.stock],
      rows: getBestRoutesByTarget(data.state).slice(0, PREVIEW_LIMIT).map(({ key, item, result, mode }) => ({
        id: item.id,
        name: formatItemName(item, locale),
        href: page === "trends" ? getTrendRouteHref(locale, key) : undefined,
        values: [
          price(result.buyPrice, mode.buyCurrencyName),
          price(result.sellPrice, mode.sellCurrencyName),
          formatPercent(result.roi, locale),
          ...liquidity(result.volume, result.stock)
        ]
      }))
    }
  };
}
