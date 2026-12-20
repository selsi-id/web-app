import { useNavigate } from "react-router";
import Header from "~/components/header";
import NewPlaceForm from "~/customer/my-ac/new-place-form";

export function meta() {
    return [
        { title: "Tambah Tempat Baru | Cdingin" },
        {
            name: "description",
            content: "Tambah tempat baru untuk kelola unit AC Anda di cdingin.",
        },
    ];
}

/**
 * Route page for adding a new Place.
 *
 * Provides a focused creation screen with back navigation, sticky header,
 * and the NewPlaceForm component.
 */
export default function NewPlacePage() {
    const navigate = useNavigate();

    return (
        <div className="flex-col min-h-screen bg-white">
            <Header
                isSticky
                showBack
                onBack={() => navigate("/my-ac")}
                title="Tambah Tempat"
                className="bg-white"
            />

            <main className="flex-1 max-w-lg mx-auto w-full">
                <NewPlaceForm />
            </main>
        </div>
    );
}
