import { client } from "./client";
import type { InvoiceResponse } from "~/types/invoice.types";

export const getInvoiceByOrder = async (orderId: string) => {
    return client.get<{ data: InvoiceResponse }>(`/orders/${orderId}/invoice`);
};

export const downloadInvoice = async (invoiceId: string) => {
    return client.get(`/invoices/${invoiceId}/download`, {
        responseType: "blob",
    });
};
