# Merchant Analytics Dashboard

A Next.js (App Router) + TypeScript app that turns a merchant's store order
history export into four metrics: sales over a period, trending products,
returns, and the repeat-vs-new customer split. Every metric function takes a
`startDate` and `endDate` and is independent of the HTTP layer, so it can be
called directly, unit tested, or wired behind any route.

## Data source

`src/data/store-order-history.csv` is the merchant's "Store Order History,
May to October 2025" export, one row per order line item. Its last row is
dated **2025-10-27**, which this project treats as "today" for every date
example below.

`scripts/parseOrderHistoryCsv.ts` parses that CSV into `OrderLineRecord[]`
and `scripts/build-order-history-json.ts` writes the result to
`src/data/order-history.json`, which the app actually imports at runtime.
Re-run it after replacing the CSV:

```bash
npx tsx scripts/build-order-history-json.ts
```

## Project structure

```
src/
  types/            domain types (OrderLineRecord, and one result type per metric)
  lib/
    dateRanges.ts        the "last week" / "month to date" period rules
    periodFromQuery.ts   turns an API route's query params into a DateRange
    data/loadDataset.ts  the only place that imports the dataset JSON
    metrics/             one file per metric, each a pure function
  app/
    page.tsx                         lists the endpoints
    api/metrics/sales/route.ts
    api/metrics/trending-products/route.ts
    api/metrics/returns/route.ts
    api/metrics/customers/route.ts
scripts/
  parseOrderHistoryCsv.ts       CSV -> OrderLineRecord[]
  build-order-history-json.ts  writes src/data/order-history.json
```

Each metric lives in its own module under `src/lib/metrics/`, each with its
own test file, rather than being bundled into one "metrics.ts" or one giant
API route — so a change to how returns are grouped can't accidentally touch
how trending products are ranked.

## The date rules

- **Weekly ("a week ago")**: the whole previous calendar week, Monday through
  Sunday — not a rolling 7 days back from today. Implemented in
  `getLastWeekRange()`.
- **Monthly**: from the 1st of the current month up to, but not including,
  today (month-to-date). Implemented in `getMonthToDateRange()`.

With "today" = 2025-10-27 (a Monday):
- `getLastWeekRange()` → **2025-10-20 to 2025-10-26**
- `getMonthToDateRange()` → **2025-10-01 to 2025-10-26**

## The metrics

| Metric | Function | Location |
| --- | --- | --- |
| Sales by period | `calculateSalesByPeriod` | [src/lib/metrics/salesByPeriod.ts](src/lib/metrics/salesByPeriod.ts) |
| Trending products | `getTrendingProducts` | [src/lib/metrics/trendingProducts.ts](src/lib/metrics/trendingProducts.ts) |
| Returns | `getReturnsByPeriod` | [src/lib/metrics/returnsByPeriod.ts](src/lib/metrics/returnsByPeriod.ts) |
| Repeat vs. new customers | `getCustomerRelation` | [src/lib/metrics/customerRelation.ts](src/lib/metrics/customerRelation.ts) |

Each function's own test file sits next to it (e.g.
[src/lib/metrics/salesByPeriod.test.ts](src/lib/metrics/salesByPeriod.test.ts)),
and each is called from its matching API route under
[src/app/api/metrics/](src/app/api/metrics/).

### 1. Sales by period (`calculateSalesByPeriod`)

[src/lib/metrics/salesByPeriod.ts](src/lib/metrics/salesByPeriod.ts)

Tracks sales by distinct order number (`orderId`): an order with several line
items is counted once toward `orderCount`, while `totalSales` sums every line
item's `lineTotal` (already net of its discount) in the window. Order number
tracking matters here because "total sales" and "number of orders" are two
different questions a merchant asks, and conflating line items with orders
would overcount the second.

### 2. Trending products (`getTrendingProducts`)

[src/lib/metrics/trendingProducts.ts](src/lib/metrics/trendingProducts.ts)

Ranks products by units sold (`quantity`) first, and uses revenue
(`lineTotal`) only to break a tie in units sold — per the merchant's stated
ranking rule, popularity by volume is the primary signal, not revenue.

### 3. Returns (`getReturnsByPeriod`)

[src/lib/metrics/returnsByPeriod.ts](src/lib/metrics/returnsByPeriod.ts)

Groups and filters by `returnDate`, not `orderDate`, since a return can land
in a different period than the sale it reverses (an order placed in
September can be returned in October). Returns are broken down by reason and
by day.

### 4. Repeat vs. new customers (`getCustomerRelation`)

[src/lib/metrics/customerRelation.ts](src/lib/metrics/customerRelation.ts)

Uses each line item's `isRepeatCustomer` flag to split the period's
customers into repeat vs. new, counting each customer once even if they have
multiple line items or orders in the window. `repeatRate` links the two
counts (`repeatCustomers / totalCustomers`) so the relationship is a single
number, not two you have to compare yourself.

## Terminal output — last week (2025-10-20 to 2025-10-26)

Captured by running `npx next build && npx next start` and calling each
route with `?period=last-week&referenceDate=2025-10-27`:

```
GET /api/metrics/sales?period=last-week&referenceDate=2025-10-27
{"startDate":"2025-10-20","endDate":"2025-10-26","orderCount":4,"totalSales":543.5,
 "orderNumbers":["#2917","#2988","#3054","#3102"]}

GET /api/metrics/trending-products?period=last-week&referenceDate=2025-10-27
{"startDate":"2025-10-20","endDate":"2025-10-26","products":[
  {"productId":"P-1010","productName":"Wool Beanie","unitsSold":3,"revenue":72},
  {"productId":"P-1001","productName":"Alpine Down Parka","unitsSold":1,"revenue":197.1},
  {"productId":"P-1002","productName":"Northridge Insulated Jacket","unitsSold":1,"revenue":159},
  {"productId":"P-1009","productName":"Utility Chino","unitsSold":1,"revenue":74},
  {"productId":"P-1011","productName":"Leather Gloves","unitsSold":1,"revenue":41.4}
]}

GET /api/metrics/returns?period=last-week&referenceDate=2025-10-27
{"startDate":"2025-10-20","endDate":"2025-10-26","totalReturns":4,"totalRefundAmount":792.15,
 "byReason":[
   {"reason":"Too small","count":2,"refundAmount":354.15},
   {"reason":"Too large","count":1,"refundAmount":219},
   {"reason":"Defective","count":1,"refundAmount":219}
 ],
 "byDay":[
   {"date":"2025-10-21","count":1,"refundAmount":219},
   {"date":"2025-10-23","count":1,"refundAmount":135.15},
   {"date":"2025-10-24","count":1,"refundAmount":219},
   {"date":"2025-10-26","count":1,"refundAmount":219}
 ]}

GET /api/metrics/customers?period=last-week&referenceDate=2025-10-27
{"startDate":"2025-10-20","endDate":"2025-10-26","repeatCustomers":2,"newCustomers":2,
 "totalCustomers":4,"repeatRate":0.5}
```

## Querying a period

Every route accepts:
- `?period=last-week` (default) — the previous Monday-Sunday
- `?period=month-to-date` — 1st of the month through yesterday
- `?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` — an explicit range
- `&referenceDate=YYYY-MM-DD` — evaluates `last-week` / `month-to-date` as of
  that date instead of the real current date (used above to reproduce the
  2025-10-27 "today")

`trending-products` also accepts `&limit=N`.

## Development

```bash
npm install
npx tsx scripts/build-order-history-json.ts   # only needed after changing the CSV
npm run dev          # http://localhost:3000
npm test             # vitest, 16 tests across dateRanges + the 4 metrics
npm run typecheck
npm run build
```

## Claude Code instruction excerpt

This project was scaffolded from the following instruction (abridged):

> It's a Next.js TypeScript project that runs on the Store Order history May
> to October 2025 ... write out the functions for these metrics ... Our
> first metric is ... sales over a period of time ... tracked by the order
> number, with regards to periods we consider a week ago as the whole
> previous week ... and for monthly periods we only consider from the first
> day of the month to the day before the current day. [...] trending
> products ... calculated based on order quantity and ranked by sales first
> then revenue as a tiebreaker. [...] returns ... use our return date to
> group and filter ... repeat and new customers using the repeat_customers
> data ... follow SRP and do not bundle up all the code into just a couple
> files.

## What changed / corrected along the way

- The brief described a separate "repeat_customers" dataset, but the CSV the
  merchant actually provided carries an `is_repeat_customer` flag per order
  line instead — `getCustomerRelation` was built against that real column
  rather than a dataset that doesn't exist.
- An initial pass generated synthetic mock order data before the real CSV
  was shared; that was discarded in favor of parsing the provided
  `Store Order History, May to October 2025.csv` once it was supplied.
- `month-to-date` collapses to just the 1st of the month when "today" is
  itself the 1st (there is no completed prior day yet), so the range never
  becomes invalid (end before start).

## Branching

This initial scaffold was pushed directly to `main`. Any further changes
should go through a feature branch and a PR rather than pushing to `main`
directly.
