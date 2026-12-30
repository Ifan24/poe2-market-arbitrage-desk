import Link from "next/link";

import type { Locale } from "@/lib/locale";
import { UI_TEXT } from "@/lib/market-locale";
import type { MarketPreview } from "@/lib/market-preview";

type Props = {
  preview: MarketPreview;
  locale: Locale;
  error: string;
};

export function MarketPricePreview({ preview, locale, error }: Props) {
  const t = UI_TEXT[locale];
  return (
    <div className="market-shell min-h-screen">
      <header className="border-b bg-background/80">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-sm text-muted-foreground">POE2 · {preview.league}</p>
          <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">{preview.title}</h1>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{preview.description}</p>
          <p className="mt-2 text-sm">
            {t.localSnapshot} · <time dateTime={preview.importedAt}>{preview.timeLabel}</time>
          </p>
          {error ? <p className="mt-2 text-sm text-destructive">{t.usingSavedMarketData}</p> : null}
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <section className="market-panel overflow-x-auto rounded-lg border p-4">
          <table className="w-full text-right text-sm tabular-nums [&_tr]:border-b [&_th]:font-medium [&_tr>*]:px-2 [&_tr>*]:py-3 [&_tr>*:first-child]:text-left">
            <caption className="pb-3 text-left text-lg font-semibold">{preview.heading} · {preview.rows.length}</caption>
            <thead className="text-muted-foreground">
              <tr>{preview.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
            </thead>
            <tbody className="[&_td]:whitespace-nowrap [&_td:first-of-type]:text-primary [&_th]:min-w-44">
              {preview.rows.map(({ id, name, values, href }) => (
                <tr key={id}>
                  <th scope="row">
                    {href ? <Link href={href} prefetch={false} className="underline underline-offset-4">{name}</Link> : name}
                  </th>
                  {values.map((value, index) => <td key={index}>{value}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}
