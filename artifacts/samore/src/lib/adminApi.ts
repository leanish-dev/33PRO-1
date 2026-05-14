import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const BASE = "/api";

function token() {
  return typeof window !== "undefined" ? localStorage.getItem("samore_admin_token") : null;
}

async function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const tk = token();
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(tk ? { Authorization: `Bearer ${tk}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error ?? res.statusText);
  return data as T;
}

export { adminFetch };

export interface Coupon {
  id: number;
  code: string;
  type: string;
  value: number;
  minOrderAmount: number | null;
  maxUses: number | null;
  usedCount: number;
  active: boolean;
  description: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export function useAdminCoupons() {
  return useQuery<Coupon[]>({
    queryKey: ["admin", "coupons"],
    queryFn: () => adminFetch("/coupons"),
  });
}

export function useCreateCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Coupon>) => adminFetch<Coupon>("/coupons", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "coupons"] }),
  });
}

export function useUpdateCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: Partial<Coupon> & { id: number }) =>
      adminFetch<Coupon>(`/coupons/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "coupons"] }),
  });
}

export function useDeleteCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => adminFetch<void>(`/coupons/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "coupons"] }),
  });
}

export function useAdminSettings() {
  return useQuery<Record<string, string>>({
    queryKey: ["admin", "settings"],
    queryFn: () => adminFetch("/settings"),
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, string>) =>
      adminFetch<Record<string, string>>("/settings", { method: "PUT", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "settings"] }),
  });
}

export interface FinancialReport {
  period: number;
  revenue: number;
  revenueGrowth: number;
  orders: number;
  ordersGrowth: number;
  avgTicket: number;
  avgTicketGrowth: number;
  daily: Array<{ date: string; orders: number; revenue: number }>;
  byStatus: Array<{ status: string; count: number; revenue: number }>;
  topProducts: Array<{ name: string; qty: number; revenue: number }>;
}

export function useFinancialReport(period: number = 30) {
  return useQuery<FinancialReport>({
    queryKey: ["admin", "reports", "financial", period],
    queryFn: () => adminFetch(`/reports/financial?period=${period}`),
  });
}

export interface StockReport {
  total: number;
  outOfStock: number;
  lowStock: number;
  totalValue: number;
  byCategory: Array<{ category: string; products: number; stock: number }>;
  critical: Array<{
    id: number; name: string; sku: string; stock: number; price: number;
    categoryId: number | null; imageUrl: string | null;
  }>;
}

export function useStockReport() {
  return useQuery<StockReport>({
    queryKey: ["admin", "reports", "stock"],
    queryFn: () => adminFetch("/reports/stock"),
  });
}

export interface CustomerReport {
  total: number;
  newLast30: number;
  topCustomers: Array<{ name: string; email: string; orders: number; spent: number }>;
}

export function useCustomerReport() {
  return useQuery<CustomerReport>({
    queryKey: ["admin", "reports", "customers"],
    queryFn: () => adminFetch("/reports/customers"),
  });
}

export function useAdminCategories() {
  return useQuery({
    queryKey: ["admin", "categories"],
    queryFn: () => adminFetch<Array<{ id: number; name: string; slug: string; description: string | null; productCount: number }>>("/categories"),
  });
}

export function useCreateAdminCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; slug: string; description?: string }) =>
      adminFetch("/categories", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "categories"] }),
  });
}

export function useUpdateAdminCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: number; name?: string; slug?: string; description?: string }) =>
      adminFetch(`/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "categories"] }),
  });
}

export function useDeleteAdminCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => adminFetch<void>(`/categories/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "categories"] }),
  });
}

export function useAdminUpdateStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, stock }: { id: number; stock: number }) =>
      adminFetch(`/products/${id}`, { method: "PUT", body: JSON.stringify({ stock }) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "reports", "stock"] });
      qc.invalidateQueries({ queryKey: ["products"] });
    },
  });
}
