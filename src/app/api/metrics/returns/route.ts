import { NextRequest, NextResponse } from "next/server";
import { loadOrderHistory } from "@/lib/data/loadDataset";
import { getReturnsByPeriod } from "@/lib/metrics/returnsByPeriod";
import { resolvePeriodFromSearchParams } from "@/lib/periodFromQuery";

export function GET(request: NextRequest) {
  const { startDate, endDate } = resolvePeriodFromSearchParams(request.nextUrl.searchParams);
  const result = getReturnsByPeriod(loadOrderHistory(), startDate, endDate);
  return NextResponse.json(result);
}
