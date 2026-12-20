// TODO: Remove this file when the API returns `ratingStatus` on OrderItem.
import type { ratingStatus } from "~/types/rating.types";

/**
 * Injects a dummy `ratingStatus` into each order that is "completed" and has no
 * `ratingStatus` from the API yet.
 *
 * Usage:
 *   import { injectDummyRatingStatus } from "~/common/dummy/OrderRatingStatus";
 *   const orders = injectDummyRatingStatus(response.data.data);
 */
export const DUMMY_RATING_STATUS: ratingStatus = {
    status: "open",
};

export function injectDummyRatingStatus<
    T extends { status: string; ratingStatus?: ratingStatus },
>(orders: T[]): T[] {
    return orders.map((order) => ({
        ...order,
        ratingStatus:
            order.ratingStatus ??
            (order.status === "completed" ? DUMMY_RATING_STATUS : undefined),
    }));
}
