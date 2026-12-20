import { Check, Loader2, Snowflake } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "~/components/ui/sheet";
import { saveAcUnit } from "~/lib/place-storage";
import {
    AC_TYPE_CONFIGS,
    COMMON_AC_BRANDS,
    COMMON_AC_CAPACITIES,
    type AcTypeKind,
    type AcUnit,
} from "~/types/place.types";

interface AddAcSheetProps {
    isOpen: boolean;
    onClose: () => void;
    placeId: string;
    placeName: string;
    onSuccess: (newUnit: AcUnit) => void;
}

export default function AddAcSheet({
    isOpen,
    onClose,
    placeId,
    placeName,
    onSuccess,
}: Readonly<AddAcSheetProps>) {
    const [name, setName] = useState("");
    const [acType, setAcType] = useState<AcTypeKind>("split");
    const [brand, setBrand] = useState("");
    const [pk, setPk] = useState("1 PK");
    const [notes, setNotes] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const resetForm = () => {
        setName("");
        setAcType("split");
        setBrand("");
        setPk("1 PK");
        setNotes("");
        setError(null);
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedName = name.trim();

        if (!trimmedName) {
            setError("Nama unit AC wajib diisi.");
            return;
        }

        setIsSubmitting(true);
        try {
            const savedUnit = saveAcUnit({
                place_id: placeId,
                name: trimmedName,
                ac_type: acType,
                brand: brand || undefined,
                pk: pk || undefined,
                notes: notes.trim() || undefined,
            });

            toast.success(`Unit "${savedUnit.name}" berhasil ditambahkan!`);
            onSuccess(savedUnit);
            handleClose();
        } catch (err) {
            console.error("Gagal menambahkan unit AC:", err);
            toast.error("Gagal menambahkan unit AC. Silakan coba lagi.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Sheet open={isOpen} onOpenChange={handleClose}>
            <SheetContent
                side="bottom"
                className="rounded-t-3xl max-w-lg mx-auto p-5 max-h-[90vh] overflow-y-auto"
            >
                <SheetHeader className="text-left mb-4">
                    <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <Snowflake className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <SheetTitle className="text-lg font-bold text-gray-900">
                                Tambah Unit AC
                            </SheetTitle>
                            <p className="text-xs text-gray-500">
                                di {placeName}
                            </p>
                        </div>
                    </div>
                </SheetHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* 1. AC Name */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-800 mb-1">
                            Nama Unit AC <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                if (error) setError(null);
                            }}
                            placeholder="Contoh: AC Kamar Utama, AC Tamu..."
                            className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-normal text-gray-900 placeholder:text-gray-400 focus:outline-none transition-colors ${
                                error
                                    ? "border-red-500 bg-red-50/30"
                                    : "border-gray-200 focus:border-primary bg-white"
                            }`}
                        />
                        {error && (
                            <p className="mt-1 text-xs text-red-500">{error}</p>
                        )}
                    </div>

                    {/* 2. AC Type (Pills selector) */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                            Tipe AC <span className="text-red-500">*</span>
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            {AC_TYPE_CONFIGS.filter((c) => c.id !== "other").map(
                                (item) => {
                                    const isSelected = acType === item.id;
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setAcType(item.id)}
                                            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                                                isSelected
                                                    ? "border-primary bg-primary text-white shadow-xs"
                                                    : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                                            }`}
                                        >
                                            {isSelected && (
                                                <Check className="w-3.5 h-3.5" />
                                            )}
                                            <span>{item.name}</span>
                                        </button>
                                    );
                                }
                            )}
                        </div>
                    </div>

                    {/* 3. Brand & Capacity PK (2 columns) */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-gray-800 mb-1">
                                Merek
                            </label>
                            <select
                                value={brand}
                                onChange={(e) => setBrand(e.target.value)}
                                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm font-normal text-gray-900 bg-white focus:outline-none focus:border-primary"
                            >
                                <option value="">Pilih merek...</option>
                                {COMMON_AC_BRANDS.map((b) => (
                                    <option key={b} value={b}>
                                        {b}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-800 mb-1">
                                Kapasitas (PK)
                            </label>
                            <select
                                value={pk}
                                onChange={(e) => setPk(e.target.value)}
                                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm font-normal text-gray-900 bg-white focus:outline-none focus:border-primary"
                            >
                                {COMMON_AC_CAPACITIES.map((c) => (
                                    <option key={c} value={c}>
                                        {c}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* 4. Notes (Optional) */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-800 mb-1">
                            Catatan Tambahan{" "}
                            <span className="font-normal text-gray-400">
                                (Opsional)
                            </span>
                        </label>
                        <input
                            type="text"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Misal: Sering menetes, sudah ganti freon..."
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-normal text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-primary bg-white"
                        />
                    </div>

                    {/* Actions */}
                    <div className="pt-2 flex items-center gap-3">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="w-1/3 py-3 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 active:scale-[0.98] transition-transform"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={!name.trim() || isSubmitting}
                            className="flex-1 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 active:scale-[0.98] transition-transform flex items-center justify-center gap-2 disabled:bg-primary/50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Menyimpan...</span>
                                </>
                            ) : (
                                <span>Simpan Unit AC</span>
                            )}
                        </button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
