import { client } from "./client";
import type { OrderItem } from "~/types/order.types";
import type { Payment } from "~/types/payment.type";

export const confirmCashPayment = async (invoiceId: string) => {
    return client.post<{ data: OrderItem }>(`/payments/invoices/${invoiceId}/confirm-cash-payment`, {});
};

export const createPayment = async (invoiceId: string, paymentMethod: string) => {
    return client.post<{ data: { paymentId: string } }>(`/payments/invoices/${invoiceId}/core-api`, {
        paymentMethod,
    });
};

export const getPayment = async (paymentId: string) => {
    return client.get<{ data: Payment }>(`/payments/${paymentId}`);
};

