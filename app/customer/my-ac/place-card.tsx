import {
    AirVent,
    Building,
    Building2,
    ChevronRight,
    Compass,
    Home,
    Hotel,
    MapPin,
    Plus,
    Store,
} from "lucide-react";
import { type JSX } from "react";
import {
    PROPERTY_TYPE_OPTIONS,
    type Place,
    type PropertyTypeId,
} from "~/types/place.types";

const PROPERTY_ICONS: Record<PropertyTypeId, JSX.Element> = {
    house: <Home className="w-5 h-5" />,
    boarding_house: <Building className="w-5 h-5" />,
    office: <Building2 className="w-5 h-5" />,
    shop: <Store className="w-5 h-5" />,
    villa: <Hotel className="w-5 h-5" />,
    other: <Compass className="w-5 h-5" />,
};

interface PlaceCardProps {
    place: Place;
    onSelect?: (placeId: string) => void;
    onAddAc?: (placeId: string) => void;
}

export default function PlaceCard({
    place,
    onSelect,
    onAddAc,
}: Readonly<PlaceCardProps>) {
    const propertyOption = PROPERTY_TYPE_OPTIONS.find(
        (opt) => opt.id === place.property_type
    );
    const typeLabel = propertyOption?.name ?? "Tempat";

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={() => onSelect?.(place.id)}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect?.(place.id);
                }
            }}
            className="group bg-white border border-gray-200 rounded-2xl p-4 shadow-md hover:border-primary/40 hover:shadow-lg active:scale-[0.99] transition-none cursor-pointer select-none"
        >
            {/* Header: Icon, Name & Property Type */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                        {PROPERTY_ICONS[place.property_type] ?? (
                            <Home className="w-5 h-5" />
                        )}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-base text-gray-900 group-hover:text-primary transition-colors leading-tight">
                                {place.name}
                            </h3>
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-600">
                                {typeLabel}
                            </span>
                        </div>
                        {place.location_detail ? (
                            <p className="text-xs text-gray-500 mt-1 flex items-center gap-1 line-clamp-1">
                                <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                                <span>{place.location_detail}</span>
                            </p>
                        ) : (
                            <p className="text-xs text-gray-400 mt-1">
                                Belum ada catatan lokasi
                            </p>
                        )}
                    </div>
                </div>

                <div className="text-gray-400 group-hover:text-primary transition-colors p-1 rounded-lg">
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
                </div>
            </div>

            {/* AC Units Preview / Placeholder */}
            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-gray-500">
                    <AirVent className="w-4 h-4 text-primary" />
                    <span>{place.ac_count ?? 0} unit AC terdaftar</span>
                </div>
            </div>
        </div>
    );
}
