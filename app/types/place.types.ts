/**
 * Domain types for Customer Places and AC Units inventory.
 *
 * Architecture hierarchy:
 * Pengguna (User) → Tempat (Place) → Unit AC (AcUnit) → Riwayat Servis (ServiceHistory)
 *
 * Invariant:
 * Every physical AC unit is represented as a single distinct AcUnit record.
 * Multi-quantity fields are strictly disallowed in the permanent inventory.
 */

// ---------------------------------------------------------------------------
// Property Types (Tempat)
// ---------------------------------------------------------------------------

export type PropertyTypeId =
    | "house"
    | "boarding_house"
    | "office"
    | "shop"
    | "villa"
    | "other";

export interface PropertyTypeOption {
    id: PropertyTypeId;
    name: string;
    description: string;
    icon: "Home" | "Building" | "Building2" | "Store" | "Hotel" | "Compass";
}

export const PROPERTY_TYPE_OPTIONS: readonly PropertyTypeOption[] = [
    {
        id: "house",
        name: "Rumah",
        description: "Rumah tinggal pribadi atau keluarga",
        icon: "Home",
    },
    {
        id: "boarding_house",
        name: "Kos / Apartemen",
        description: "Kamar kos, kontrakan, atau unit apartemen",
        icon: "Building",
    },
    {
        id: "office",
        name: "Kantor",
        description: "Ruang kantor atau tempat kerja",
        icon: "Building2",
    },
    {
        id: "shop",
        name: "Ruko / Toko",
        description: "Rumah toko, kios, atau tempat usaha",
        icon: "Store",
    },
    {
        id: "villa",
        name: "Villa",
        description: "Rumah singgah atau tempat liburan",
        icon: "Hotel",
    },
    {
        id: "other",
        name: "Lainnya",
        description: "Gudang, studio, atau properti lain",
        icon: "Compass",
    },
] as const;

// ---------------------------------------------------------------------------
// Place Entity
// ---------------------------------------------------------------------------

export interface Place {
    id: string;
    name: string;
    property_type: PropertyTypeId;
    location_detail: string;
    ac_count?: number;
    created_at: string;
    updated_at: string;
}

export interface CreatePlaceDto {
    name: string;
    property_type: PropertyTypeId;
    location_detail?: string;
}

export interface UpdatePlaceDto {
    name?: string;
    property_type?: PropertyTypeId;
    location_detail?: string;
}

// ---------------------------------------------------------------------------
// AC Unit Entity (Unit AC per Tempat)
// ---------------------------------------------------------------------------

export type AcTypeKind = "split" | "standing" | "cassette" | "other";

export type AcHealthStatus = "good" | "needs_service" | "broken";

export interface AcTypeConfig {
    id: AcTypeKind;
    name: string;
    iconName: string;
}

export const AC_TYPE_CONFIGS: readonly AcTypeConfig[] = [
    { id: "split", name: "AC Split", iconName: "split-ac" },
    { id: "standing", name: "AC Standing", iconName: "standing-ac" },
    { id: "cassette", name: "AC Cassette", iconName: "cassette-ac" },
    { id: "other", name: "Lainnya", iconName: "other-ac" },
] as const;

export const COMMON_AC_BRANDS: readonly string[] = [
    "Daikin",
    "Panasonic",
    "Sharp",
    "LG",
    "Polytron",
    "Gree",
    "Samsung",
    "TCL",
    "Mitsubishi",
    "Aqua",
    "Midea",
    "Changhong",
] as const;

export const COMMON_AC_CAPACITIES: readonly string[] = [
    "0.5 PK",
    "0.75 PK",
    "1 PK",
    "1.5 PK",
    "2 PK",
    "2.5 PK",
    "3 PK",
    "5 PK",
] as const;

/**
 * An individual physical AC device registered inside a Place.
 */
export interface AcUnit {
    id: string;
    place_id: string;
    name: string; // e.g. "AC Kamar Utama", "AC Ruang Tamu"
    ac_type: AcTypeKind; // "split" | "standing" | "cassette" | "other"
    brand?: string; // e.g. "Daikin", "Panasonic"
    pk?: string; // e.g. "1 PK", "1.5 PK"
    serial_number?: string;
    purchase_year?: number;
    notes?: string;
    status: AcHealthStatus; // "good" | "needs_service" | "broken"
    last_serviced_at?: string; // ISO 8601 date string
    created_at: string;
    updated_at: string;
}

export interface CreateAcUnitDto {
    place_id: string;
    name: string;
    ac_type: AcTypeKind;
    brand?: string;
    pk?: string;
    serial_number?: string;
    purchase_year?: number;
    notes?: string;
}

export interface UpdateAcUnitDto {
    name?: string;
    ac_type?: AcTypeKind;
    brand?: string;
    pk?: string;
    serial_number?: string;
    purchase_year?: number;
    notes?: string;
    status?: AcHealthStatus;
}

/**
 * Place with full relation details including its registered AC units.
 */
export interface PlaceDetail extends Place {
    ac_units: AcUnit[];
}
