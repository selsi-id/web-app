import { client } from "./client";
import type { CreateOrderRequestDto, OrderItem } from "~/types/order.types";

export const createOrder = async (data: CreateOrderRequestDto) => {
    return client.post<{ data: OrderItem }>("/orders", data);
};

export const getTechnicianOrder = async (orderId: string) => {
    return client.get<{ data: OrderItem }>(`/orders/technician/${orderId}`);
};

export const updateOrderStatus = async (
    orderId: string,
    data: { status: string; technicianLatitude?: number; technicianLongitude?: number }
) => {
    return client.patch<{ data: OrderItem }>(`/orders/${orderId}/status`, data);
};
