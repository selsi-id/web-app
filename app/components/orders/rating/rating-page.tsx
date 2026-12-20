import { Button, Chip, styled, Switch, Typography } from "@mui/material";
import type { SwitchProps } from "@mui/material/Switch";
import Rating from "@mui/material/Rating";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { useState } from "react";
import Header from "~/components/header";
import { formattedDate } from "~/common/utils";

interface RatingTag {
    code: string;
    label: string;
    icon: React.ReactNode;
}

const RATING_TAGS: RatingTag[] = [
    { code: "kesegaran", label: "Kesegaran", icon: <span>❄️</span> },
    { code: "rasa", label: "Rasa", icon: <span>😋</span> },
    { code: "porsi", label: "Porsi", icon: <span>🍽️</span> },
    { code: "kebersihan", label: "Kebersihan", icon: <span>✨</span> },
    { code: "kemasan", label: "Kemasan", icon: <span>📦</span> },
    { code: "kualitas", label: "Kualitas", icon: <span>🏆</span> },
];

const Android12Switch = styled((props: SwitchProps) => (
    <Switch
        focusVisibleClassName=".Mui-focusVisible"
        disableRipple
        {...props}
    />
))(({ theme }) => ({
    width: 44,
    height: 26,
    padding: 0,
    "& .MuiSwitch-switchBase": {
        padding: 0,
        margin: 2,
        transitionDuration: "300ms",
        "&.Mui-checked": {
            transform: "translateX(17px)",
            color: "#fff",
            "& + .MuiSwitch-track": {
                backgroundColor: "#057895",
                opacity: 1,
                border: 0,
            },
        },
    },
    "& .MuiSwitch-thumb": {
        boxSizing: "border-box",
        width: 22,
        height: 22,
    },
    "& .MuiSwitch-track": {
        borderRadius: 26 / 2,
        backgroundColor: "#d9d9d9",
        opacity: 1,
        transition: theme.transitions.create(["background-color"], {
            duration: 500,
        }),
    },
}));

export default function RatingPage() {
    const navigate = useNavigate();
    const { orderId } = useParams();
    const [searchParams] = useSearchParams();
    const role =
        (searchParams.get("role") as "customer" | "technician") || "customer";
    const initialStar = Number(searchParams.get("initialStar")) || 0;
    const [star, setStar] = useState(initialStar);
    const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
    const [feedback, setFeedback] = useState("");
    const [isAnonymous, setIsAnonymous] = useState(false);

    const toggleTag = (id: string) => {
        const next = new Set(selectedTags);
        if (next.has(id)) {
            next.delete(id);
        } else {
            next.add(id);
        }
        setSelectedTags(next);
    };

    const handleSubmit = () => {
        // TODO: Submit rating to API
        console.log("Submit rating:", {
            orderId: orderId || "",
            role,
            star,
            tags: Array.from(selectedTags),
            feedback,
            isAnonymous,
        });
        navigate(-1);
    };

    const isCustomer = role === "customer";

    return (
        <div className="min-h-screen bg-white">
            <Header
                title={``}
                // showBack
                isSticky
                showBorder={false}
                // onBack={() => navigate(-1)}
                className="bg-white border-b flex items-center text-center"
            >
                <div className="flex flex-col text-start gap-1 mt-5 -ml-2">
                    <p className="font-medium text-sm">{`Order ID ${orderId}`}</p>
                    {/*TODO: get completed at date from order*/}
                    <p className="font-light text-xs mb-3">
                        {formattedDate(
                            new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
                            {
                                withTime: true,
                            },
                        )}
                    </p>
                </div>
            </Header>

            <div className="max-w-lg flex flex-col justify-center text-center mx-auto bg-white">
                <div className="text-center border-b p-6">
                    <h2 className="text-lg font-medium mb-2">
                        Gimana {isCustomer ? "teknisi-nya?" : "pelanggan-nya?"}
                    </h2>
                    <p className="text-sm font-medium">
                        (1 mengecewakan, 5 mantap!)
                    </p>
                    <Rating
                        name="rating"
                        value={star}
                        onChange={(_, newValue) => setStar(newValue ?? 0)}
                        max={5}
                        className="mt-4 gap-3 -mb-20"
                        sx={{ fontSize: "2.75rem", color: "#ffb400" }}
                    />
                </div>

                <div className="border-b p-6">
                    <h3 className="font-medium mb-4">
                        Apa yang kamu suka dari{" "}
                        {isCustomer ? "teknisi?" : "pelanggan?"}
                    </h3>
                    <div className="flex justify-center  flex-wrap gap-2">
                        {RATING_TAGS.map((tag) => {
                            const isSelected = selectedTags.has(tag.code);
                            return (
                                <Button
                                    key={tag.code}
                                    onClick={() => toggleTag(tag.code)}
                                    className={`px-1 gap-2 w-fit py-2 rounded-sm border-[1.5px] normal-case text-sm font-medium transition-all ${
                                        isSelected
                                            ? "bg-primary text-white border-gray-300"
                                            : "bg-gray-50 text-black border-gray-300 hover:bg-primary/15 active:bg-primary/25"
                                    }`}
                                >
                                    {tag.label}
                                </Button>
                            );
                        })}
                    </div>
                </div>

                <div className="mb-4 border-b p-4">
                    <h3 className="font-medium mb-3">
                        Punya sepatah dua patah kata?
                    </h3>
                    <textarea
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        rows={4}
                        className="w-full p-3 rounded-lg border-[1.5px] border-gray-200 bg-gray-50 text-black focus:outline-none focus:border-black resize-none"
                        placeholder="Ketikkan feedback kamu di sini..."
                    />
                    <p className="text-start text-xs text-gray-500 mt-1">
                        {feedback.length}/4000
                    </p>
                </div>
                <div className="px-2">
                    <div className="flex items-center justify-between mb-4 px-4 border-[1.5px] border-gray-300 bg-gray-50 rounded-full py-2">
                        <div className="flex items-center gap-2 transition">
                            {isAnonymous ? (
                                <VisibilityOffRoundedIcon
                                    className="text-gray-500"
                                    sx={{ fontSize: 18 }}
                                />
                            ) : (
                                <VisibilityRoundedIcon
                                    className="text-gray-500"
                                    sx={{ fontSize: 18 }}
                                />
                            )}
                            <Typography
                                variant="body2"
                                className="text-gray-700 font-medium text-start"
                            >
                                Sembunyikan nama dari ulasan
                            </Typography>
                        </div>
                        <Android12Switch
                            checked={isAnonymous}
                            onChange={(e) => setIsAnonymous(e.target.checked)}
                            inputProps={{ "aria-label": "anonymous" }}
                        />
                    </div>
                    <Button
                        onClick={handleSubmit}
                        disabled={star === 0}
                        className="w-full h-[52px] rounded-lg normal-case active:scale-95 text-base font-medium bg-primary text-white disabled:bg-gray-300 disabled:text-gray-500"
                    >
                        Kirim
                    </Button>
                </div>

                <p className="px-4 text-xs text-gray-500 text-center mt-3 mb-6">
                    Dengan mengirim, kamu menyetujui Syarat & Ketentuan dan
                    Kebijakan Privasi.
                </p>
            </div>
        </div>
    );
}
