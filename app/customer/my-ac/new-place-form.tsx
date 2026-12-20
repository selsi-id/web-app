import {
    Building,
    Building2,
    Check,
    Compass,
    Home,
    Hotel,
    Loader2,
    MapPin,
    Store,
} from "lucide-react";
import { useId, useState, type JSX } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { savePlace } from "~/lib/place-storage";
import {
    PROPERTY_TYPE_OPTIONS,
    type PropertyTypeId,
} from "~/types/place.types";

const MAX_NAME_LENGTH = 50;
const MAX_LOCATION_LENGTH = 250;

/** Maps each property type option to its Lucide icon component. */
const PROPERTY_ICONS: Record<PropertyTypeId, JSX.Element> = {
    house: <Home className="w-5 h-5" />,
    boarding_house: <Building className="w-5 h-5" />,
    office: <Building2 className="w-5 h-5" />,
    shop: <Store className="w-5 h-5" />,
    villa: <Hotel className="w-5 h-5" />,
    other: <Compass className="w-5 h-5" />,
};

interface FormState {
    name: string;
    property_type: PropertyTypeId;
    location_detail: string;
}

interface FormErrors {
    name?: string;
    location_detail?: string;
}

interface NewPlaceFormProps {
    onSuccess?: (newPlaceId: string) => void;
    onCancel?: () => void;
}

export default function NewPlaceForm({
    onSuccess,
    onCancel,
}: Readonly<NewPlaceFormProps>) {
    const navigate = useNavigate();
    const nameInputId = useId();
    const locationInputId = useId();

    const [form, setForm] = useState<FormState>({
        name: "",
        property_type: "house",
        location_detail: "",
    });

    const [errors, setErrors] = useState<FormErrors>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const validateForm = (values: FormState): FormErrors => {
        const validationErrors: FormErrors = {};
        const trimmedName = values.name.trim();

        if (!trimmedName) {
            validationErrors.name = "Nama tempat wajib diisi.";
        } else if (trimmedName.length > MAX_NAME_LENGTH) {
            validationErrors.name = `Nama tempat maksimal ${MAX_NAME_LENGTH} karakter.`;
        }

        if (values.location_detail.length > MAX_LOCATION_LENGTH) {
            validationErrors.location_detail = `Detail lokasi maksimal ${MAX_LOCATION_LENGTH} karakter.`;
        }

        return validationErrors;
    };

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const nextValue = e.target.value.slice(0, MAX_NAME_LENGTH);
        setForm((prev) => ({ ...prev, name: nextValue }));
        if (touched.name) {
            setErrors((prev) => ({
                ...prev,
                name: nextValue.trim() ? undefined : "Nama tempat wajib diisi.",
            }));
        }
    };

    const handleLocationChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const nextValue = e.target.value.slice(0, MAX_LOCATION_LENGTH);
        setForm((prev) => ({ ...prev, location_detail: nextValue }));
    };

    const handlePropertyTypeSelect = (propertyType: PropertyTypeId) => {
        setForm((prev) => ({ ...prev, property_type: propertyType }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setTouched({ name: true, location_detail: true });

        const validationErrors = validateForm(form);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            toast.error("Mohon lengkapi data tempat dengan benar.");
            return;
        }

        setIsSubmitting(true);
        try {
            const saved = savePlace({
                name: form.name.trim(),
                property_type: form.property_type,
                location_detail: form.location_detail.trim(),
            });

            toast.success(`Tempat "${saved.name}" berhasil ditambahkan!`);

            if (onSuccess) {
                onSuccess(saved.id);
            } else {
                navigate(`/my-ac/places/${saved.id}`);
            }
        } catch (error) {
            console.error("Gagal menyimpan tempat:", error);
            toast.error("Gagal menyimpan tempat. Silakan coba lagi.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        if (onCancel) {
            onCancel();
        } else {
            navigate("/my-ac");
        }
    };

    const isNameInvalid = touched.name && Boolean(errors.name);

    return (
        <form
            onSubmit={handleSubmit}
            className="flex flex-col flex-1 pb-32"
            noValidate
        >
            <div className="p-4 space-y-6">
                {/* 1. Property Type Selection */}
                <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                        Tipe Tempat / Properti <span className="text-red-500">*</span>
                    </label>
                    <p className="text-xs text-gray-500 mb-3">
                        Pilih jenis bangunan tempat unit AC berada.
                    </p>

                    <div className="grid grid-cols-2 gap-2.5">
                        {PROPERTY_TYPE_OPTIONS.map((opt) => {
                            const isSelected = form.property_type === opt.id;
                            return (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => handlePropertyTypeSelect(opt.id)}
                                    className={`relative flex items-start gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer active:scale-[0.98] ${
                                        isSelected
                                            ? "border-primary bg-primary/5 ring-1 ring-primary/40 shadow-xs"
                                            : "border-gray-200 bg-white hover:border-gray-300"
                                    }`}
                                >
                                    <div
                                        className={`p-2 rounded-lg transition-colors shrink-0 ${
                                            isSelected
                                                ? "bg-primary text-white"
                                                : "bg-gray-100 text-gray-600"
                                        }`}
                                    >
                                        {PROPERTY_ICONS[opt.id]}
                                    </div>

                                    <div className="flex-1 min-w-0 pr-4">
                                        <p
                                            className={`text-sm font-semibold truncate ${
                                                isSelected
                                                    ? "text-primary"
                                                    : "text-gray-900"
                                            }`}
                                        >
                                            {opt.name}
                                        </p>
                                        <p className="text-[11px] text-gray-400 line-clamp-2 mt-0.5 leading-tight">
                                            {opt.description}
                                        </p>
                                    </div>

                                    {isSelected && (
                                        <div className="absolute top-2 right-2 flex items-center justify-center w-4 h-4 rounded-full bg-primary text-white">
                                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* 2. Place Name Input */}
                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <label
                            htmlFor={nameInputId}
                            className="text-sm font-semibold text-gray-900"
                        >
                            Nama Tempat <span className="text-red-500">*</span>
                        </label>
                        <span className="text-xs text-gray-400">
                            {form.name.length}/{MAX_NAME_LENGTH}
                        </span>
                    </div>

                    <input
                        id={nameInputId}
                        type="text"
                        value={form.name}
                        onChange={handleNameChange}
                        onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                        placeholder="Contoh: Rumah Utama, Kos Melati, Kantor..."
                        aria-invalid={isNameInvalid}
                        className={`w-full px-3.5 py-3 rounded-xl border text-sm font-normal text-gray-900 placeholder:text-gray-400 focus:outline-none transition-colors ${
                            isNameInvalid
                                ? "border-red-500 focus:border-red-600 bg-red-50/20"
                                : "border-gray-200 focus:border-primary bg-white"
                        }`}
                    />

                    {isNameInvalid ? (
                        <p className="mt-1 text-xs text-red-500">{errors.name}</p>
                    ) : (
                        <p className="mt-1 text-xs text-gray-400">
                            Gunakan nama yang mudah dikenali untuk mengelompokkan AC.
                        </p>
                    )}
                </div>

                {/* 3. Location Detail Input */}
                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <label
                            htmlFor={locationInputId}
                            className="text-sm font-semibold text-gray-900 flex items-center gap-1.5"
                        >
                            <span>Detail Lokasi / Alamat</span>
                            <span className="text-xs font-normal text-gray-400">
                                (Opsional)
                            </span>
                        </label>
                        <span className="text-xs text-gray-400">
                            {form.location_detail.length}/{MAX_LOCATION_LENGTH}
                        </span>
                    </div>

                    <div className="relative">
                        <textarea
                            id={locationInputId}
                            rows={3}
                            value={form.location_detail}
                            onChange={handleLocationChange}
                            placeholder="Contoh: Jl. Soekarno Hatta No. 12, Balikpapan (Lantai 2, dekat pos satpam)..."
                            className="w-full px-3.5 py-3 rounded-xl border border-gray-200 text-sm font-normal text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-primary bg-white resize-none transition-colors"
                        />
                    </div>

                    <p className="mt-1 text-xs text-gray-400 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span>
                            Membantu teknisi mengetahui lokasi AC saat jadwal servis.
                        </span>
                    </p>
                </div>
            </div>

            {/* Bottom Floating Action Bar */}
            <div className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white border-t border-gray-200 p-4 flex items-center gap-3 z-30 shadow-lg">
                {/*<button
                    type="button"
                    onClick={handleCancel}
                    disabled={isSubmitting}
                    className="w-1/3 h-12 rounded-xl text-sm font-semibold border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 active:scale-[0.98] transition-transform cursor-pointer disabled:opacity-50"
                >
                    Batal
                </button>*/}

                <Button
                    type="submit"
                    disabled={!form.name.trim() || isSubmitting}
                    className="w-full block h-[48px] rounded-full text-center text-[16px] font-medium bg-primary text-white capitalize active:scale-95 transition-none cursor-pointer disabled:bg-primary/50 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Menyimpan...</span>
                        </>
                    ) : (
                        <span>Simpan Tempat</span>
                    )}
                </Button>
            </div>
        </form>
    );
}
