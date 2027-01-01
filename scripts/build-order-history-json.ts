/**
 * Converts src/data/store-order-history.csv (the merchant's provided
 * export) into src/data/order-history.json, the shape the app actually
 * imports at runtime. Re-run this after replacing the CSV with a new
 * export: `npx tsx scripts/build-order-history-json.ts`.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseOrderHistoryCsv } from "./parseOrderHistoryCsv";

const csvPath = resolve(__dirname, "..", "src", "data", "store-order-history.csv");
const jsonPath = resolve(__dirname, "..", "src", "data", "order-history.json");

const csvText = readFileSync(csvPath, "utf-8");
const records = parseOrderHistoryCsv(csvText);

writeFileSync(jsonPath, JSON.stringify(records, null, 2) + "\n", "utf-8");
console.log(`parsed ${records.length} line items from ${csvPath}`);
console.log(`wrote ${jsonPath}`);
