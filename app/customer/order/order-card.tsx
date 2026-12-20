import { Button } from "@mui/material";
import { AirVent, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router";
import { formattedDate } from "~/common/utils";
import { getStatusLabel, type OrderItem } from "~/types/order.types";

interface CustomerOrderCardProps {
    order: OrderItem;
}

export default function CustomerOrderCard({
    order,
}: Readonly<CustomerOrderCardProps>) {
    const {
        text: statusText,
        textColor: statusColor,
        bgColor: bgStatusColor,
    } = getStatusLabel(order.status);
    const navigate = useNavigate();
    const formatDate = formattedDate(order.serviceDate, { withTime: false });

    const handleCardClick = () => {
        navigate(`/order/${order.id}`);
    };

    return (
        <button
            onClick={handleCardClick}
            className="border-b-[1.3px] bg-white overflow-hidden pl-4 py-3 cursor-pointer transition duration-50 ease-in transform hover:bg-gray-50 active:bg-gray-100 w-full"
        >
            {/* Top section */}
            <div className="w-full text-start cursor-pointer">
                <div className="flex justify-between border-b-[1.3px] mb-2 pb-2">
                    {/* Left section */}
                    <div className="">
                        <h1 className="font-medium text-md">{order.id}</h1>{" "}
                        {/* order id*/}
                        <h2 className="text-gray-600">{formatDate}</h2>{" "}
                        {/* order date*/}
                        <p className="text-gray-600 text-sm">
                            {order.propertyType}
                        </p>{" "}
                        {/* order property type*/}
                    </div>
                    {/* Right section: align to end */}
                    <div className="flex flex-col items-end space-y-2 mr-4">
                        <ChevronRight size={18} color="#888" className="mt-1" />
                        {order.status === "completed" &&
                        order.ratingStatus === "open" ? (
                            <Button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(
                                        `/order/${order.id}/rating?role=customer&initialStar=0`,
                                    );
                                }}
                                className={`text-white rounded-full px-2 py-1 normal-case font-normal ${bgStatusColor} active:scale-95`}
                            >
                                Beri rating
                            </Button>
                        ) : (
                            <span
                                className={`mt-2 rounded-xs text-sm font-medium text-right ${statusColor} flex items-center h-7`}
                            >
                                {statusText}
                            </span>
                        )}
                    </div>
                </div>
                {/* Bottom section */}
                <div className="flex items-center text-sm text-gray-500 mr-4">
                    <span className="w-56 md:w-80 line-clamp-1">
                        {order.problems.join(", ")}
                    </span>
                    <div className="flex items-center ml-auto">
                        <AirVent className="mr-2" size={20} />
                        <span>{order.totalUnits} Unit</span>
                    </div>
                </div>
            </div>
        </button>
    );
}
