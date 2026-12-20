import { Button } from "@mui/material";
import Avatar from "@mui/material/Avatar";
import Rating from "@mui/material/Rating";
import { MessageCircleMore, Phone } from "lucide-react";
import technician3d from "public/3d_technician.webp";
import type { OrderItem } from "~/types/order.types";

interface TechnicianCardProps {
    order: OrderItem;
}

export default function TechnicianCard({
    order,
}: Readonly<TechnicianCardProps>) {
    return (
        <div className=" bg-white shadow-xs border-x border-b border-gray-200">
            {order.status === "pending" && (
                <div className="pr-4 pt-2 pb-4 flex items-center text-start">
                    <img src={technician3d} className="w-30" />

                    <div>
                        <p className="text-gray-800 text-md font-medium">
                            Kami lagi nyari teknisi jagoan buatmu...
                        </p>
                        <p className="text-xs font-normal text-gray-600 pt-1.5">
                            Ditunggu ya, yang booking lagi rame 🙏
                        </p>
                    </div>
                </div>
            )}
            {order.status !== "cancelled" && order.technician && (
                <>
                    <div className="px-4 pt-4 pb-2 flex items-center text-start">
                        <div className="flex gap-4">
                            <div className={`items-center text-center`}>
                                <button className="w-12 h-12 p-0 m-0 border-none items-center text-center">
                                    <Avatar
                                        src={order.technician?.avatarUrl}
                                        className="mb-1 w-12 h-12"
                                    />
                                </button>
                            </div>

                            <div>
                                <p className="text-gray-800 text-sm font-medium">
                                    {order.technician?.name}
                                </p>
                                <div className="flex gap-0.5">
                                    <Rating
                                        name="technician-rating"
                                        value={1}
                                        max={1}
                                        className="h-8"
                                        readOnly
                                    />
                                    <p className="text-xs font-medium pt-1.5">
                                        {order.technician?.rating}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {order.status !== "completed" && (
                        <div className="flex items-center text-center gap-1 justify-between border-t border-gray-300">
                            {/* Phone Button */}
                            <Button
                                onClick={() => {
                                    window.open(
                                        `tel:+62${order.technician?.phoneNumber}`,
                                        "_blank",
                                    );
                                }}
                                className="pt-2 normal-case text-gray-800 text-sm font-medium rounded-none cursor-pointer flex gap-1 border-gray-200 hover:bg-gray-50 active:bg-gray-100 w-full h-11"
                            >
                                <Phone className="text-gray-800" size={20} />
                                Telepon
                            </Button>

                            <div className="border-r-1 rounded-none border-gray-300 h-11" />

                            <Button
                                onClick={() => {
                                    window.open(
                                        `https://api.whatsapp.com/send?phone=62${order.technician?.phoneNumber}`,
                                        "_blank",
                                    );
                                }}
                                className="pt-2 normal-case text-gray-800 text-sm font-medium rounded-none cursor-pointer flex gap-1 border-gray-200 hover:bg-gray-50 active:bg-gray-100 w-full h-11"
                            >
                                <MessageCircleMore
                                    className="text-gray-800"
                                    size={21}
                                />
                                Chat
                            </Button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
