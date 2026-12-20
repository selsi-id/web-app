import type {
    AcUnit,
    CreateAcUnitDto,
    CreatePlaceDto,
    Place,
    PlaceDetail,
    UpdateAcUnitDto,
    UpdatePlaceDto,
} from "~/types/place.types";

const PLACES_STORAGE_KEY = "cdingin_customer_places";
const AC_UNITS_STORAGE_KEY = "cdingin_customer_ac_units";

/**
 * In-memory fallback if localStorage is inaccessible or during SSR.
 */
let memoryPlacesStore: Place[] = [];
let memoryAcUnitsStore: AcUnit[] = [];

/**
 * Checks whether browser localStorage is accessible.
 */
function isLocalStorageAvailable(): boolean {
    if (typeof window === "undefined") {
        return false;
    }
    try {
        const testKey = "__test_storage__";
        window.localStorage.setItem(testKey, testKey);
        window.localStorage.removeItem(testKey);
        return true;
    } catch {
        return false;
    }
}

// ---------------------------------------------------------------------------
// Seed Data (Pre-populates Budi's sample house from product spec if empty)
// ---------------------------------------------------------------------------

const SEED_PLACE_ID = "place_rumah_budi";

const INITIAL_SEED_PLACES: Place[] = [
    {
        id: SEED_PLACE_ID,
        name: "Rumah",
        property_type: "house",
        location_detail: "Jl. Soekarno Hatta No. 12, Balikpapan",
        created_at: "2026-09-01T08:00:00.000Z",
        updated_at: "2026-09-01T08:00:00.000Z",
    },
];

const INITIAL_SEED_AC_UNITS: AcUnit[] = [
    {
        id: "ac_kamar_anak",
        place_id: SEED_PLACE_ID,
        name: "AC Kamar Anak",
        ac_type: "split",
        brand: "Panasonic",
        pk: "1 PK",
        status: "good",
        last_serviced_at: "2026-08-15T09:30:00.000Z",
        created_at: "2026-09-01T08:10:00.000Z",
        updated_at: "2026-09-01T08:10:00.000Z",
    },
    {
        id: "ac_kamar_utama",
        place_id: SEED_PLACE_ID,
        name: "AC Kamar Utama",
        ac_type: "split",
        brand: "Daikin",
        pk: "1 PK",
        status: "good",
        last_serviced_at: "2026-10-02T14:00:00.000Z",
        created_at: "2026-09-01T08:15:00.000Z",
        updated_at: "2026-09-01T08:15:00.000Z",
    },
    {
        id: "ac_ruang_tamu",
        place_id: SEED_PLACE_ID,
        name: "AC Ruang Tamu",
        ac_type: "split",
        brand: "Panasonic",
        pk: "1.5 PK",
        status: "needs_service",
        last_serviced_at: "2026-06-20T11:00:00.000Z",
        created_at: "2026-09-01T08:20:00.000Z",
        updated_at: "2026-09-01T08:20:00.000Z",
    },
    {
        id: "ac_ruang_keluarga",
        place_id: SEED_PLACE_ID,
        name: "AC Ruang Keluarga",
        ac_type: "standing",
        brand: undefined, // brand not specified per prompt example
        pk: "2 PK",
        status: "good",
        last_serviced_at: "2026-07-10T10:00:00.000Z",
        created_at: "2026-09-01T08:25:00.000Z",
        updated_at: "2026-09-01T08:25:00.000Z",
    },
];

let isInitialized = false;

function initializeStores(): void {
    if (isInitialized) return;
    isInitialized = true;

    if (!isLocalStorageAvailable()) {
        if (memoryPlacesStore.length === 0) {
            memoryPlacesStore = [...INITIAL_SEED_PLACES];
            memoryAcUnitsStore = [...INITIAL_SEED_AC_UNITS];
        }
        return;
    }

    try {
        const existingPlaces = window.localStorage.getItem(PLACES_STORAGE_KEY);
        const existingAcs = window.localStorage.getItem(AC_UNITS_STORAGE_KEY);

        // If completely first run and never set, initialize seed
        if (existingPlaces === null) {
            window.localStorage.setItem(
                PLACES_STORAGE_KEY,
                JSON.stringify(INITIAL_SEED_PLACES)
            );
        }
        if (existingAcs === null) {
            window.localStorage.setItem(
                AC_UNITS_STORAGE_KEY,
                JSON.stringify(INITIAL_SEED_AC_UNITS)
            );
        }
    } catch (e) {
        console.error("Failed to initialize place storage:", e);
    }
}

// ---------------------------------------------------------------------------
// Place Operations
// ---------------------------------------------------------------------------

/**
 * Retrieves all saved places for the customer, augmented with current AC counts.
 */
export function getSavedPlaces(): Place[] {
    initializeStores();

    let places: Place[] = [];
    let allAcs: AcUnit[] = [];

    if (!isLocalStorageAvailable()) {
        places = [...memoryPlacesStore];
        allAcs = [...memoryAcUnitsStore];
    } else {
        try {
            const rawPlaces = window.localStorage.getItem(PLACES_STORAGE_KEY);
            places = rawPlaces ? JSON.parse(rawPlaces) : [];

            const rawAcs = window.localStorage.getItem(AC_UNITS_STORAGE_KEY);
            allAcs = rawAcs ? JSON.parse(rawAcs) : [];
        } catch (error) {
            console.error("Failed to read places from localStorage:", error);
            return [];
        }
    }

    // Attach accurate ac_count
    return places.map((p) => ({
        ...p,
        ac_count: allAcs.filter((ac) => ac.place_id === p.id).length,
    }));
}

/**
 * Retrieves a single place by ID, including all its individual AC units.
 */
export function getPlaceById(id: string): PlaceDetail | undefined {
    initializeStores();
    const places = getSavedPlaces();
    const place = places.find((p) => p.id === id);
    if (!place) return undefined;

    const acUnits = getAcUnitsByPlaceId(id);
    return {
        ...place,
        ac_units: acUnits,
        ac_count: acUnits.length,
    };
}

/**
 * Saves a new place into storage.
 */
export function savePlace(dto: CreatePlaceDto): Place {
    initializeStores();
    const newPlace: Place = {
        id: `place_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        name: dto.name.trim(),
        property_type: dto.property_type,
        location_detail: (dto.location_detail ?? "").trim(),
        ac_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    };

    const currentPlaces = getSavedPlaces();
    const updated = [newPlace, ...currentPlaces];

    if (isLocalStorageAvailable()) {
        try {
            window.localStorage.setItem(PLACES_STORAGE_KEY, JSON.stringify(updated));
        } catch (error) {
            console.error("Failed to save place to localStorage:", error);
        }
    } else {
        memoryPlacesStore = updated;
    }

    return newPlace;
}

/**
 * Updates an existing place's metadata.
 */
export function updatePlace(
    id: string,
    dto: UpdatePlaceDto
): Place | undefined {
    initializeStores();
    const current = getSavedPlaces();
    const index = current.findIndex((p) => p.id === id);
    if (index === -1) return undefined;

    const existing = current[index];
    const updatedPlace: Place = {
        ...existing,
        name: dto.name !== undefined ? dto.name.trim() : existing.name,
        property_type: dto.property_type ?? existing.property_type,
        location_detail:
            dto.location_detail !== undefined
                ? dto.location_detail.trim()
                : existing.location_detail,
        updated_at: new Date().toISOString(),
    };

    current[index] = updatedPlace;

    if (isLocalStorageAvailable()) {
        try {
            window.localStorage.setItem(PLACES_STORAGE_KEY, JSON.stringify(current));
        } catch (error) {
            console.error("Failed to update place in localStorage:", error);
        }
    } else {
        memoryPlacesStore = current;
    }

    return updatedPlace;
}

/**
 * Removes a place by ID, along with all AC units attached to it.
 */
export function deletePlace(id: string): boolean {
    initializeStores();
    const currentPlaces = getSavedPlaces();
    const updatedPlaces = currentPlaces.filter((p) => p.id !== id);

    if (updatedPlaces.length === currentPlaces.length) {
        return false;
    }

    // Cascade delete associated AC units
    const currentAcs = getAllAcUnits();
    const updatedAcs = currentAcs.filter((ac) => ac.place_id !== id);

    if (isLocalStorageAvailable()) {
        try {
            window.localStorage.setItem(
                PLACES_STORAGE_KEY,
                JSON.stringify(updatedPlaces)
            );
            window.localStorage.setItem(
                AC_UNITS_STORAGE_KEY,
                JSON.stringify(updatedAcs)
            );
        } catch (error) {
            console.error("Failed to delete place from localStorage:", error);
        }
    } else {
        memoryPlacesStore = updatedPlaces;
        memoryAcUnitsStore = updatedAcs;
    }

    return true;
}

// ---------------------------------------------------------------------------
// AC Unit Operations
// ---------------------------------------------------------------------------

function getAllAcUnits(): AcUnit[] {
    initializeStores();
    if (!isLocalStorageAvailable()) {
        return [...memoryAcUnitsStore];
    }
    try {
        const raw = window.localStorage.getItem(AC_UNITS_STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        console.error("Failed to read AC units from localStorage:", e);
        return [];
    }
}

/**
 * Retrieves all AC units registered to a specific place.
 */
export function getAcUnitsByPlaceId(placeId: string): AcUnit[] {
    const all = getAllAcUnits();
    return all.filter((ac) => ac.place_id === placeId);
}

/**
 * Adds an individual AC unit to a place.
 */
export function saveAcUnit(dto: CreateAcUnitDto): AcUnit {
    initializeStores();
    const newUnit: AcUnit = {
        id: `ac_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        place_id: dto.place_id,
        name: dto.name.trim(),
        ac_type: dto.ac_type,
        brand: dto.brand?.trim() || undefined,
        pk: dto.pk?.trim() || undefined,
        serial_number: dto.serial_number?.trim() || undefined,
        purchase_year: dto.purchase_year,
        notes: dto.notes?.trim() || undefined,
        status: "good",
        last_serviced_at: undefined,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    };

    const currentAcs = getAllAcUnits();
    const updated = [newUnit, ...currentAcs];

    if (isLocalStorageAvailable()) {
        try {
            window.localStorage.setItem(
                AC_UNITS_STORAGE_KEY,
                JSON.stringify(updated)
            );
        } catch (error) {
            console.error("Failed to save AC unit to localStorage:", error);
        }
    } else {
        memoryAcUnitsStore = updated;
    }

    return newUnit;
}

/**
 * Deletes an individual AC unit by ID.
 */
export function deleteAcUnit(id: string): boolean {
    initializeStores();
    const current = getAllAcUnits();
    const updated = current.filter((u) => u.id !== id);

    if (updated.length === current.length) {
        return false;
    }

    if (isLocalStorageAvailable()) {
        try {
            window.localStorage.setItem(
                AC_UNITS_STORAGE_KEY,
                JSON.stringify(updated)
            );
        } catch (error) {
            console.error("Failed to delete AC unit from localStorage:", error);
        }
    } else {
        memoryAcUnitsStore = updated;
    }

    return true;
}
