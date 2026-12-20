export type AcTypeOption = {
    id: string;
    name: string;
    icon: string; // Path to icon
};

/**
 * Re-exporting AC unit entity models from place.types.ts for comprehensive type access.
 */
export type {
    AcHealthStatus,
    AcTypeConfig,
    AcTypeKind,
    AcUnit,
    CreateAcUnitDto,
    UpdateAcUnitDto,
} from "./place.types";
export {
    AC_TYPE_CONFIGS,
    COMMON_AC_BRANDS,
    COMMON_AC_CAPACITIES,
} from "./place.types";
