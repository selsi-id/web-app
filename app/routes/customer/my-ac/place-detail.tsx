import {
    AirVent,
    Building,
    Building2,
    Compass,
    Home,
    Hotel,
    MapPin,
    MoreVertical,
    Pencil,
    Plus,
    Store,
    Trash2,
    Wrench,
} from "lucide-react";
import { useEffect, useState, type JSX } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import Header from "~/components/header";
import AddAcSheet from "~/customer/my-ac/add-ac-sheet";
import PlaceAcCard from "~/customer/my-ac/place-ac-card";
import {
    deleteAcUnit,
    deletePlace,
    getPlaceById,
    updatePlace,
} from "~/lib/place-storage";
import {
    PROPERTY_TYPE_OPTIONS,
    type AcUnit,
    type PlaceDetail,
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

export function meta() {
    return [
        { title: "Detail Tempat | Cdingin" },
        {
            name: "description",
            content: "Detail tempat dan daftar unit AC terdaftar di cdingin.",
        },
    ];
}

/**
 * Detail Place screen.
 *
 * Displays the place profile, contextual service booking banner, and
 * a 2-column responsive grid of all AC units registered to this place.
 */
export default function PlaceDetailPage() {
    const navigate = useNavigate();
    const { placeId } = useParams<{ placeId: string }>();

    const [place, setPlace] = useState<PlaceDetail | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Modals & Sheets
    const [isAddAcOpen, setIsAddAcOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    // Edit place state
    const [editName, setEditName] = useState("");
    const [editLocation, setEditLocation] = useState("");

    const refreshPlaceData = () => {
        if (!placeId) return;
        const data = getPlaceById(placeId);
        if (data) {
            setPlace(data);
            setEditName(data.name);
            setEditLocation(data.location_detail || "");
        } else {
            setPlace(null);
        }
        setIsLoading(false);
    };

    useEffect(() => {
        refreshPlaceData();
    }, [placeId]);

    const handleSaveEditPlace = (e: React.FormEvent) => {
        e.preventDefault();
        if (!place || !editName.trim()) return;

        const updated = updatePlace(place.id, {
            name: editName.trim(),
            location_detail: editLocation.trim(),
        });

        if (updated) {
            toast.success("Informasi tempat berhasil diperbarui!");
            setIsEditModalOpen(false);
            refreshPlaceData();
        }
    };

    const handleDeletePlace = () => {
        if (!place) return;
        const success = deletePlace(place.id);
        if (success) {
            toast.success(`Tempat "${place.name}" berhasil dihapus.`);
            navigate("/my-ac");
        } else {
            toast.error("Gagal menghapus tempat.");
        }
    };

    const handleDeleteAcUnit = (unitId: string) => {
        const success = deleteAcUnit(unitId);
        if (success) {
            toast.success("Unit AC berhasil dihapus.");
            refreshPlaceData();
        } else {
            toast.error("Gagal menghapus unit AC.");
        }
    };

    const handleBookServiceForUnit = (unit: AcUnit) => {
        toast(`Mempersiapkan pesanan servis untuk ${unit.name}...`);
        navigate("/order/new");
    };

    if (isLoading) {
        return (
            <div className="flex flex-col min-h-screen bg-gray-50">
                <Header isSticky showBack onBack={() => navigate("/my-ac")} title="Detail Tempat" className="bg-white" />
                <div className="flex-1 flex items-center justify-center p-8">
                    <p className="text-sm text-gray-400">Memuat data tempat...</p>
                </div>
            </div>
        );
    }

    if (!place) {
        return (
            <div className="flex flex-col min-h-screen bg-gray-50">
                <Header isSticky showBack onBack={() => navigate("/my-ac")} title="Tempat Tidak Ditemukan" className="bg-white" />
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center text-3xl mb-4">
                        🏚️
                    </div>
                    <h3 className="text-base font-bold text-gray-900 mb-1">
                        Tempat tidak ditemukan
                    </h3>
                    <p className="text-xs text-gray-500 mb-6 max-w-xs">
                        Tempat ini mungkin telah dihapus atau tautan tidak valid.
                    </p>
                    <button
                        type="button"
                        onClick={() => navigate("/my-ac")}
                        className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold"
                    >
                        Kembali ke AC Saya
                    </button>
                </div>
            </div>
        );
    }

    const propertyOption = PROPERTY_TYPE_OPTIONS.find(
        (opt) => opt.id === place.property_type
    );
    const typeLabel = propertyOption?.name ?? "Tempat";
    const acUnits = place.ac_units || [];

    return (
        <div className="flex-col min-h-screen bg-white">
        {/* Top Navigation Header */}
        <Header
            isSticky
            showBack
            onBack={() => navigate("/my-ac")}
            title={place.name}
            className="bg-white flex justify-between items-center"
        >
          {/* More Menu */}
          <div className="">
              <button
                  type="button"
                  onClick={() => setIsMenuOpen((prev) => !prev)}
                  className="p-4 pt- text-gray-500 hover:text-gray-800 rounded-lg active:scale-95 cursor-pointer"
                  aria-label="Pilihan tempat"
              >
                  <MoreVertical className="w-5 h-5" />
              </button>

              {isMenuOpen && (
                  <div
                      onClick={() => setIsMenuOpen(false)}
                      className="absolute right-0 top-9 z-50 w-44 bg-white border border-gray-200 rounded-2xl shadow-xl p-1.5 text-xs"
                  >
                      <button
                          type="button"
                          onClick={() => setIsEditModalOpen(true)}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-xl text-left"
                      >
                          <Pencil className="w-4 h-4 text-gray-500" />
                          <span>Edit Info Tempat</span>
                      </button>
                      <button
                          type="button"
                          onClick={() => setIsDeleteModalOpen(true)}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-red-600 hover:bg-red-50 rounded-xl text-left"
                      >
                          <Trash2 className="w-4 h-4 text-red-500" />
                          <span>Hapus Tempat</span>
                      </button>
                  </div>
              )}
          </div>
        </Header>


            {/* Main Content Area */}
            <main className="flex-1 max-w-lg mx-auto w-full p-4 space-y-4 pb-28">

          {/* 2. Contextual Quick Service Booking Banner */}
          {acUnits.length > 0 &&
          (
                <div className="relative overflow-hidden bg-gradient-to-br from-[#057895] to-[#01a2c6] text-white rounded-2xl p-4 shadow-md">
                    <div className="relative z-10 flex items-start justify-between gap-3 shadow-xl">
                        <div>
                            <h3 className="font-bold text-sm leading-snug">
                                Mau servis AC di {place.name}?
                            </h3>
                            <p className="text-xs text-white/80 mt-0.5 leading-relaxed max-w-xs">
                                Pesan teknisi profesional cdingin langsung ke alamat ini tanpa ribet.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/order/new")}
                        className="mt-3 w-full py-2.5 px-4 bg-white text-primary text-xs font-bold rounded-xl active:scale-[0.98] transition-transform shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                    >
                        <span>Pesan Servis Sekarang</span>
                        <span>→</span>
                    </button>
                </div>
          )
          }

                {/* 3. Section Header: AC Units */}
                <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm text-gray-900">
                            Unit AC di Sini
                        </h3>
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-gray-200 text-gray-700">
                            {acUnits.length}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsAddAcOpen(true)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary/80 active:scale-95 transition-none cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Tambah AC</span>
                    </button>
                </div>

                {/* 4. 2-COLUMN AC UNITS GRID */}
                {acUnits.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3">
                        {acUnits.map((unit) => (
                            <PlaceAcCard
                                key={unit.id}
                                unit={unit}
                                onSelect={(u) => {
                                    toast(`Memilih ${u.name}`);
                                }}
                                onDelete={handleDeleteAcUnit}
                                onBookService={handleBookServiceForUnit}
                            />
                        ))}
                    </div>
                ) : (
                    /* Empty State inside place */
                    <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-6 text-center">
                        <div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center mx-auto mb-3">
                            <AirVent className="w-6 h-6" />
                        </div>
                        <h4 className="font-bold text-sm text-gray-800 mb-1">
                            Belum Ada Unit AC
                        </h4>
                        <p className="text-xs text-gray-500 mb-4 max-w-xs mx-auto">
                            Catat unit AC yang ada di {place.name} agar riwayat servisnya tersimpan rapi.
                        </p>
                        <button
                            type="button"
                            onClick={() => setIsAddAcOpen(true)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold active:scale-95 transition-none cursor-pointer"
                        >
                            <span>Tambah Unit AC Pertama</span>
                        </button>
                    </div>
                )}
            </main>

            {/* Add AC Sheet */}
            <AddAcSheet
                isOpen={isAddAcOpen}
                onClose={() => setIsAddAcOpen(false)}
                placeId={place.id}
                placeName={place.name}
                onSuccess={() => refreshPlaceData()}
            />

            {/* Edit Place Modal */}
            {isEditModalOpen && (
                <div
                    className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
                    onClick={() => setIsEditModalOpen(false)}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white rounded-2xl p-5 w-full max-w-sm shadow-xl"
                    >
                        <h3 className="text-base font-bold text-gray-900 mb-3">
                            Edit Informasi Tempat
                        </h3>
                        <form onSubmit={handleSaveEditPlace} className="space-y-3">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">
                                    Nama Tempat
                                </label>
                                <input
                                    type="text"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">
                                    Detail Lokasi / Alamat
                                </label>
                                <textarea
                                    rows={2}
                                    value={editLocation}
                                    onChange={(e) => setEditLocation(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary resize-none"
                                />
                            </div>
                            <div className="flex items-center gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsEditModalOpen(false)}
                                    className="w-1/2 py-2 rounded-xl border border-gray-300 text-xs font-semibold text-gray-700 cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="w-1/2 py-2 rounded-xl bg-primary text-white text-xs font-semibold cursor-pointer"
                                >
                                    Simpan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Place Confirmation Modal */}
            {isDeleteModalOpen && (
                <div
                    className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
                    onClick={() => setIsDeleteModalOpen(false)}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white rounded-2xl p-5 w-full max-w-sm shadow-xl text-center"
                    >
                        <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
                            <Trash2 className="w-6 h-6" />
                        </div>
                        <h3 className="text-base font-bold text-gray-900 mb-1">
                            Hapus Tempat "{place.name}"?
                        </h3>
                        <p className="text-xs text-gray-500 mb-5 leading-relaxed">
                            Semua {acUnits.length} unit AC di tempat ini juga akan terhapus secara permanen.
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setIsDeleteModalOpen(false)}
                                className="w-1/2 py-2.5 rounded-xl border border-gray-300 text-xs font-semibold text-gray-700"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleDeletePlace}
                                className="w-1/2 py-2.5 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                            >
                                Ya, Hapus
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
