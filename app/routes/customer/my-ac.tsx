import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import Header from "~/components/header";
import { Button } from "~/components/ui/button";
import MyAcEmptyState from "~/customer/my-ac/empty-state";
import PlaceCard from "~/customer/my-ac/place-card";
import { getSavedPlaces } from "~/lib/place-storage";
import type { Place } from "~/types/place.types";

/**
 * "AC Saya" — Customer AC inventory screen.
 *
 * Renders the empty state for first-time users or the saved places list
 * once places have been registered.
 */
export default function MyAcPage() {
    const navigate = useNavigate();
    const [places, setPlaces] = useState<Place[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Read stored places on mount
        const stored = getSavedPlaces();
        setPlaces(stored);
        setIsLoading(false);
    }, []);

    const isEmpty = places.length === 0;

    return (
        <div className="w-full flex-col min-h-screen ">
            <Header
                isSticky
                title="AC Saya"
                showProfile
                className="bg-white"
            />

            {!isLoading && isEmpty && (
                <div className="bg-white flex-1 flex flex-col">
                    <MyAcEmptyState />
                </div>
            )}

            {!isLoading && !isEmpty && (
                <div className="flex-1 max-w-lg mx-auto w-full p-4 space-y-3 pb-28">
                    <div className="flex items-center justify-between mb-1">
                        <div>
                            <h2 className="text-base font-bold text-gray-900">
                                Daftar Tempat
                            </h2>
                            <p className="text-xs text-gray-500">
                                {places.length} tempat terdaftar
                            </p>
                        </div>

                        <Button
                            type="button"
                            onClick={() => navigate("/my-ac/places/new")}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-white text-xs font-medium active:scale-95 transition-none cursor-pointer"
                        >
                            <span>Tambah Tempat</span>
                        </Button>
                    </div>

                    <div className="space-y-3">
                        {places.map((place) => (
                            <PlaceCard
                                key={place.id}
                                place={place}
                                onSelect={(placeId) => navigate(`/my-ac/places/${placeId}`)}
                                onAddAc={(placeId) => navigate(`/my-ac/places/${placeId}`)}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
