import { apiClient } from './apiClient';
import { ApiResponse } from '../types/api.types';
import { Invoice, InvoiceItem } from '../types/billing.types';

export interface DailyRevenueReport {
  date: string;
  revenue: number;
  count?: number;
}

export interface AddInvoiceItemInput {
  description: string;
  quantity: number;
  unit_price: number;
}

// All billing routes are served under /api/v1/billing (mounted in app.ts)
const BASE = '/billing';

export const billingService = {
  /** Patient self-service: fetch own invoices (requires 'patient' role) */
  async getMyInvoices(): Promise<ApiResponse<Invoice[]>> {
    const res = await apiClient.get(`${BASE}/my-bills`);
    return res.data;
  },

  /** Admin/staff: fetch invoices for a specific patient by their patient-record ID */
  async getPatientInvoices(patientId: number): Promise<ApiResponse<Invoice[]>> {
    const res = await apiClient.get(`${BASE}/patient/${patientId}`);
    return res.data;
  },

  async getDailyRevenue(): Promise<ApiResponse<DailyRevenueReport[]>> {
    const res = await apiClient.get(`${BASE}/reports/daily-revenue`);
    return res.data;
  },

  async getInvoiceById(id: number): Promise<ApiResponse<Invoice>> {
    const res = await apiClient.get(`${BASE}/${id}`);
    return res.data;
  },

  async addInvoiceItem(invoiceId: number, data: AddInvoiceItemInput): Promise<ApiResponse<InvoiceItem>> {
    const res = await apiClient.post(`${BASE}/${invoiceId}/items`, data);
    return res.data;
  },

  /** Pay an invoice by ID with cash or card */
  async processPayment(invoiceId: number, paymentMethod: 'cash' | 'card'): Promise<ApiResponse<Invoice>> {
    const res = await apiClient.post(`${BASE}/${invoiceId}/pay`, { payment_method: paymentMethod });
    return res.data;
  },

  /** Initiate a Stripe checkout session for an invoice */
  async createCheckoutSession(invoiceId: number): Promise<ApiResponse<{ checkout_url: string }>> {
    const res = await apiClient.post(`${BASE}/${invoiceId}/create-checkout-session`, {});
    return res.data;
  },
};
