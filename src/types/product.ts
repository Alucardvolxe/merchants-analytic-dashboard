export interface TrendingProduct {
  productId: string;
  productName: string;
  unitsSold: number;
  revenue: number;
}

export interface TrendingProductsResult {
  startDate: string;
  endDate: string;
  products: TrendingProduct[];
}
