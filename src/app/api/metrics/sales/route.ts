import { NextRequest, NextResponse } from "next/server";
import { loadOrderHistory } from "@/lib/data/loadDataset";
import { calculateSalesByPeriod } from "@/lib/metrics/salesByPeriod";
import { resolvePeriodFromSearchParams } from "@/lib/periodFromQuery";

export function GET(request: NextRequest) {
  const { startDate, endDate } = resolvePeriodFromSearchParams(request.nextUrl.searchParams);
  const result = calculateSalesByPeriod(loadOrderHistory(), startDate, endDate);
  return NextResponse.json(result);
}
