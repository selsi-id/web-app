import { AirVent, MoreVertical, Snowflake, Trash2, Wrench } from "lucide-react";
import { useState } from "react";
import type { AcUnit } from "~/types/place.types";

interface PlaceAcCardProps {
    unit: AcUnit;
    onSelect?: (unit: AcUnit) => void;
    onDelete?: (unitId: string) => void;
    onBookService?: (unit: AcUnit) => void;
}

/**
 * Compact AC Unit card tailored specifically for 2-column grid presentation.
 *
 * Shows unit name, type, brand, capacity (PK), health status, and quick actions.
 */
export default function PlaceAcCard({
    unit,
    onSelect,
    onDelete,
    onBookService,
}: Readonly<PlaceAcCardProps>) {
    const [showMenu, setShowMenu] = useState(false);

    const typeDisplay =
        unit.ac_type === "split"
            ? "Split"
            : unit.ac_type === "standing"
            ? "Standing"
            : unit.ac_type === "cassette"
            ? "Cassette"
            : "AC";

    const brandDisplay = unit.brand || "Merek belum dicatat";
    const capacityDisplay = unit.pk || "-";

    const isNeedsService = unit.status === "needs_service";

    return (
        <div
            onClick={() => onSelect?.(unit)}
            className="group relative flex flex-col justify-between bg-white border border-gray-100 rounded-2xl p-3.5 shadow-lg hover:border-primary/40 hover:shadow-xl active:scale-[0.98] transition-all cursor-pointer overflow-hidden min-h-[170px]"
        >
            {/* Top Bar: Icon Badge & Status Dot & Overflow Menu */}
            <div className="flex items-center justify-between gap-1 mb-2.5">
                <div className="flex items-center gap-1.5">
                    <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        {unit.ac_type === "standing" ? (
                            <AirVent className="w-4 h-4 text-primary" />
                        ) : (
                            <Snowflake className="w-4 h-4 text-primary" />
                        )}
                    </div>
                    <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                        {typeDisplay}
                    </span>
                </div>

                <div className="flex items-center gap-1">
                    {/* Health Status Indicator */}
                    <span
                        title={
                            isNeedsService
                                ? "Perlu diservis rutin"
                                : "Kondisi baik"
                        }
                        className={`w-2 h-2 rounded-full shrink-0 ${
                            isNeedsService ? "bg-amber-500 animate-pulse" : "bg-emerald-500"
                        }`}
                    />

                    {/* Quick Menu Button */}
                    {onDelete && (
                        <div className="relative">
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowMenu((prev) => !prev);
                                }}
                                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 cursor-pointer"
                                aria-label="Menu unit AC"
                            >
                                <MoreVertical className="w-3.5 h-3.5" />
                            </button>

                            {showMenu && (
                                <div
                                    onClick={(e) => e.stopPropagation()}
                                    className="absolute right-0 top-6 z-20 w-36 bg-white border border-gray-200 rounded-xl shadow-lg p-1 text-xs"
                                >
                                    {onBookService && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowMenu(false);
                                                onBookService(unit);
                                            }}
                                            className="w-full flex items-center gap-2 px-2.5 py-1.5 text-gray-700 hover:bg-gray-50 rounded-lg text-left"
                                        >
                                            <Wrench className="w-3.5 h-3.5 text-primary" />
                                            <span>Pesan Servis</span>
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowMenu(false);
                                            onDelete(unit.id);
                                        }}
                                        className="w-full flex items-center gap-2 px-2.5 py-1.5 text-red-600 hover:bg-red-50 rounded-lg text-left"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        <span>Hapus Unit</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Middle: Unit Name & Details */}
            <div className="flex-1 my-1">
                <h4 className="font-bold text-sm text-gray-900 leading-tight line-clamp-2 mb-1">
                    {unit.name}
                </h4>

                <p className="text-xs text-gray-500 truncate font-medium">
                    {brandDisplay}
                </p>

                <div className="mt-1 flex items-center gap-1.5">
                    <span className="inline-block px-1.5 py-0.5 rounded-md bg-secondary/10 text-secondary text-[11px] font-semibold">
                        {capacityDisplay}
                    </span>

                    {isNeedsService && (
                        <span className="inline-block px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[10px] font-medium border border-amber-200/60">
                            Perlu Servis
                        </span>
                    )}
                </div>
            </div>

            {/* Bottom Meta: Last Service Date */}
            <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
                <span className="truncate">
                    {unit.last_serviced_at
                        ? `Servis: ${formatShortDate(unit.last_serviced_at)}`
                        : "Belum servis"}
                </span>
                <span className="text-primary font-semibold text-xs ml-1 group-hover:translate-x-0.5 transition-transform">
                    ›
                </span>
            </div>
        </div>
    );
}

function formatShortDate(dateStr: string): string {
    try {
        const d = new Date(dateStr);
        return d.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
        });
    } catch {
        return dateStr;
    }
}
