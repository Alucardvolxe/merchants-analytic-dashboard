export interface ReturnsPeriodResult {
  startDate: string;
  endDate: string;
  totalReturns: number;
  totalRefundAmount: number;
  byReason: Array<{ reason: string; count: number; refundAmount: number }>;
  byDay: Array<{ date: string; count: number; refundAmount: number }>;
}
