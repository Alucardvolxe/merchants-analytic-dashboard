import { NextRequest, NextResponse } from "next/server";
import { loadOrderHistory } from "@/lib/data/loadDataset";
import { getTrendingProducts } from "@/lib/metrics/trendingProducts";
import { resolvePeriodFromSearchParams } from "@/lib/periodFromQuery";

export function GET(request: NextRequest) {
  const { startDate, endDate } = resolvePeriodFromSearchParams(request.nextUrl.searchParams);
  const limitParam = request.nextUrl.searchParams.get("limit");
  const limit = limitParam ? Number(limitParam) : undefined;
  const result = getTrendingProducts(loadOrderHistory(), startDate, endDate, limit);
  return NextResponse.json(result);
}
