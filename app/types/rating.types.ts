export type RatingStatusType = "open" | "closed" | "rated" | "expired";
export type RatingDirectionType =
    | "customer_to_technician"
    | "customer_to_service"
    | "customer_to_app"
    | "technician_to_customer"
    | "technician_to_app";

export type ratingStatus = {
    status: RatingStatusType;
};

// rating tags based on direction
export type ratingTagItem = {
    code: string;
    label: string;
    min_stars: number;
    max_stars: number;
};

export type customerRatingDirectionStatus = {
    order_id: string;
    expires_at: Date;
    order_completed_at: Date;
    directions: {
        customer_to_technician: {
            status: RatingStatusType;
            stars: number;
        };
        customer_to_app: {
            status: RatingStatusType;
            stars: number;
        };
        customer_to_service: {
            status: RatingStatusType;
            stars: number;
        };
    };
};

export type technicianRatingDirectionStatus = {
    order_id: string;
    expires_at: Date;
    order_completed_at: Date;
    directions: {
        technician_to_customer: {
            status: RatingStatusType;
            stars: number;
        };
        technician_to_app: {
            status: RatingStatusType;
            stars: number;
        };
    };
};
