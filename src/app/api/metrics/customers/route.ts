import { NextRequest, NextResponse } from "next/server";
import { loadOrderHistory } from "@/lib/data/loadDataset";
import { getCustomerRelation } from "@/lib/metrics/customerRelation";
import { resolvePeriodFromSearchParams } from "@/lib/periodFromQuery";

export function GET(request: NextRequest) {
  const { startDate, endDate } = resolvePeriodFromSearchParams(request.nextUrl.searchParams);
  const result = getCustomerRelation(loadOrderHistory(), startDate, endDate);
  return NextResponse.json(result);
}
