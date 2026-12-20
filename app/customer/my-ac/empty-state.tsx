import { AirVent } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "~/components/ui/button";

/**
 * Displayed when a customer has no registered places or AC units yet.
 *
 * Design goals:
 * - Single, clear primary action ("Tambah Tempat")
 * - Non-blocking secondary escape hatch to book a service without registering
 * - Simple SVG illustration — no external image dependency
 */
export default function MyAcEmptyState() {
    const navigate = useNavigate();

    return (
        <div className="flex w-full flex-col items-center justify-center flex-1 px-8 py-16 text-center">
            <Illustration />

            <h2 className="mt-8 text-xl font-bold text-gray-900 leading-snug">
              Belum ada tempat tersimpan
            </h2>

            <p className="mt-3 text-sm text-gray-500 leading-relaxed max-w-xs">
                Simpan AC yang kamu miliki agar lebih mudah mengenali setiap
                unit dan melihat riwayat servisnya.
            </p>

            <Button
                onClick={() => navigate("/my-ac/places/new")}
                // className="mt-8 w-full max-w-xs flex items-center justify-center gap-2 bg-primary text-white font-semibold text-sm rounded-xl px-5 py-4 active:scale-[0.97]"
                className="mt-8 w-full block h-[48px] rounded-full text-center text-[16px] font-medium bg-primary text-white capitalize active:scale-95 transition-none cursor-pointer"
            >
                Tambah Tempat
            </Button>

            <Divider />

            <p className="text-sm text-gray-400">
                Belum ingin mencatat AC?{" "}
                <button
                    onClick={() => navigate("/order/new")}
                    className="text-primary font-semibold underline underline-offset-2"
                >
                    Pesan servis seperti biasa
                </button>
            </p>
        </div>
    );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/** Inline SVG illustration: house with a wall-mounted split-AC unit. */
function Illustration() {
    return (
        <svg
            viewBox="0 0 160 140"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-44 h-auto"
            aria-hidden="true"
        >
            {/* House body */}
            <rect x="22" y="66" width="116" height="70" rx="5" fill="#E6F4F8" />

            {/* Roof */}
            <path d="M10 66 L80 18 L150 66 Z" fill="#057895" />

            {/* Door */}
            <rect x="60" y="102" width="40" height="34" rx="5" fill="#01A2C6" opacity="0.55" />
            <circle cx="97" cy="120" r="2.5" fill="#057895" />

            {/* Left window */}
            <rect x="28" y="82" width="28" height="20" rx="3" fill="white" stroke="#01A2C6" strokeWidth="1.5" />
            <line x1="42" y1="82" x2="42" y2="102" stroke="#01A2C6" strokeWidth="1" />

            {/* AC unit (indoor — mounted on right wall section) */}
            <rect x="104" y="80" width="30" height="14" rx="4" fill="#057895" />
            <rect x="107" y="84" width="20" height="1.5" rx="1" fill="#01A2C6" opacity="0.9" />
            <rect x="107" y="87.5" width="15" height="1.5" rx="1" fill="#01A2C6" opacity="0.65" />
            <rect x="107" y="91" width="10" height="1.5" rx="1" fill="#01A2C6" opacity="0.4" />
            {/* AC power dot */}
            <circle cx="128" cy="83.5" r="2" fill="#4ADE80" />

            {/* Snowflake particles */}
            <text x="6" y="52" fontSize="13" fill="#01A2C6" opacity="0.45">❄</text>
            <text x="135" y="44" fontSize="9" fill="#01A2C6" opacity="0.3">❄</text>
            <text x="22" y="38" fontSize="8" fill="#057895" opacity="0.2">❄</text>
        </svg>
    );
}

/** Thin "or" divider between the primary CTA and the secondary escape hatch. */
function Divider() {
    return (
        <div className="flex items-center gap-3 my-5 w-full max-w-xs">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400">atau</span>
            <div className="flex-1 h-px bg-gray-200" />
        </div>
    );
}
