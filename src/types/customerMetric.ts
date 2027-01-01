export interface CustomerRelationResult {
  startDate: string;
  endDate: string;
  repeatCustomers: number;
  newCustomers: number;
  totalCustomers: number;
  repeatRate: number; // repeatCustomers / totalCustomers, 0 when totalCustomers is 0
}
