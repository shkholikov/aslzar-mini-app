import { useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { BadgeCheckIcon, UserIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Skeleton } from "../ui/skeleton";
import { useUser } from "@/hooks/useUser";
import { useTelegram } from "@/hooks/useTelegram";
import { cn } from "@/lib/utils";
import { GLASS_CARD } from "@/lib/styles";
import { bonusBalances } from "@/lib/bonus";
import { formatSom } from "@/lib/format";

/** Avatar ring per 1C level; an unknown level keeps the neutral border. */
const TIER_RING: Record<string, string> = {
	Silver: "ring-slate-300",
	Gold: "ring-[#be9941]",
	Diamond: "ring-sky-300"
};

/** Uzbek greeting for the current hour in Tashkent, whatever timezone the phone is set to. */
function greetingForNow(): string {
	const hour = Number(
		new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Tashkent" }).format(new Date())
	);
	if (hour >= 5 && hour < 11) return "Xayrli tong";
	if (hour >= 11 && hour < 17) return "Xayrli kun";
	if (hour >= 17 && hour < 23) return "Xayrli kech";
	return "Xayrli tun";
}

/** Up to two initials from a full name: "Karimova Dilnoza" → "KD". */
function initialsOf(name: string): string {
	return name
		.split(/\s+/)
		.slice(0, 2)
		.map((part) => part.trim().charAt(0))
		.filter(Boolean)
		.join("")
		.toUpperCase();
}

/**
 * Telegram photo with initials as the fallback, ringed in the colour of the customer's 1C level.
 * `name` drives the initials and alt text, so pass the same name the screen shows next to it.
 */
export function UserAvatar({ name, className, textClassName }: { name: string; className?: string; textClassName?: string }) {
	const tg = useTelegram();
	const { data } = useUser();
	const photoUrl = tg?.initDataUnsafe?.user?.photo_url || "";
	const uroven = data?.code === 0 ? (data.bonusInfo?.uroven ?? null) : null;
	const initials = initialsOf(name);

	return (
		<Avatar
			className={cn(
				"size-12 ring-2 ring-offset-2 ring-offset-background",
				uroven ? (TIER_RING[uroven] ?? "ring-border") : "ring-border",
				className
			)}
		>
			<AvatarImage src={photoUrl} alt={name || "Profil"} />
			<AvatarFallback className={cn("bg-[#be9941]/15 text-[#7a5f1f] text-base font-semibold", textClassName)}>
				{initials || <UserIcon className="size-5" />}
			</AvatarFallback>
		</Avatar>
	);
}

/** "MURATOVA" → "Muratova", "o'g'iloy" → "O'g'iloy". 1C stores names in capitals. */
function titleCase(text: string): string {
	return text
		.toLowerCase()
		.split(/(\s+|-)/)
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join("");
}

/**
 * The name to greet the customer by: the 1C surname and first name (their legal name) for
 * customers, the Telegram name for everyone else. Shared by the home header and /profile.
 */
export function customerName(
	oneC: { familiya?: unknown; imya?: unknown } | null | undefined,
	tgUser: { first_name?: string; last_name?: string } | null | undefined
): string {
	const fromOneC = [oneC?.familiya, oneC?.imya].filter((part): part is string => typeof part === "string" && part.trim() !== "");
	if (fromOneC.length) return titleCase(fromOneC.join(" ").trim());
	return [tgUser?.first_name, tgUser?.last_name].filter(Boolean).join(" ");
}

export function Profile() {
	const tg = useTelegram();
	const router = useRouter();
	const { data, loading } = useUser();

	const greeting = useMemo(greetingForNow, []);

	const verified = data?.code === 0;
	const fullName = customerName(verified ? data : null, tg?.initDataUnsafe?.user);
	const uroven: string | null = verified ? (data.bonusInfo?.uroven ?? null) : null;

	const go = (path: string) => {
		tg?.HapticFeedback?.impactOccurred("medium");
		router.push(path);
	};

	return (
		<section className="w-full px-2 mb-2">
			{/* No card around the header: it is the lightest block on the screen, so the stats panel below reads as the one card. */}
			<button
				type="button"
				onClick={() => go("/profile")}
				className="flex w-full flex-col items-center gap-1 py-1 text-center active:opacity-60 transition-opacity"
			>
				<UserAvatar name={loading ? "" : fullName} className="size-[84px] ring-[3px] ring-offset-[3px] m-1.5" textClassName="text-3xl" />
				<p className="mt-1 text-[13px] text-muted-foreground">{fullName || loading ? `${greeting},` : `${greeting}!`}</p>
				{/* Skeleton while 1C loads: otherwise the Telegram name shows first and flips to the 1C name. */}
				{loading ? (
					<>
						<Skeleton className="h-7 w-44 rounded-full" />
						<Skeleton className="mt-1 h-6 w-28 rounded-full" />
					</>
				) : (
					<>
						{/* A long name wraps to a second centred line; the badge is inline, so it follows the last word. */}
						{fullName && (
							<p className="max-w-full text-center text-[22px] font-bold leading-tight text-balance break-words">
								{fullName}
								{verified && (
									<BadgeCheckIcon
										aria-label="Tasdiqlangan mijoz"
										className="ml-1.5 inline-block size-5 align-[-3px] fill-blue-500 text-white"
									/>
								)}
							</p>
						)}
						{uroven && <LevelChip level={uroven} className="mt-1" />}
					</>
				)}
			</button>

			<ProfileStats className="mt-3" />
		</section>
	);
}

/** "Gold daraja" pill with the crown icon. The 1C level, shown under the customer's name. */
export function LevelChip({ level, className }: { level: string; className?: string }) {
	return (
		<span
			className={cn(
				"inline-flex items-center gap-1.5 rounded-full bg-[#be9941] py-0.5 pl-1.5 pr-3 text-xs font-semibold text-white",
				className
			)}
		>
			<Image src="/icons/crown.webp" alt="" width={18} height={18} className="object-contain" sizes="18px" />
			{level} daraja
		</span>
	);
}

/**
 * Contracts, cashback and referral bonus in one glass panel, split by thin dividers.
 * Shared by the home header and /profile. The level is not here: it sits under the name.
 */
export function ProfileStats({ className }: { className?: string }) {
	const tg = useTelegram();
	const router = useRouter();
	const { data, loading } = useUser();

	const verified = data?.code === 0;
	const contracts = `${verified ? (data.contract?.ids?.length ?? 0) : 0} ta`;
	const { cashback, referral } = bonusBalances(verified ? data : null);

	const go = (path: string) => {
		tg?.HapticFeedback?.impactOccurred("medium");
		router.push(path);
	};

	// Stats exist only for ASLZAR customers; unregistered users get RegisterPromptCard instead.
	if (!loading && !verified) return null;
	return (
		<div className={cn(GLASS_CARD, "grid w-full grid-cols-3 px-1 py-3.5", className)}>
			<StatColumn icon="/icons/contract.webp" label="Shartnoma" loading={loading} value={contracts} onClick={() => go("/finance")} />
			<StatColumn
				icon="/icons/bonus.webp"
				label="Keshbek"
				loading={loading}
				value={cashback === null ? "—" : formatSom(cashback)}
				unit={cashback === null ? undefined : "so'm"}
				onClick={() => go("/finance")}
				divided
			/>
			<StatColumn
				icon="/icons/oxup.webp"
				label="Referal bonus"
				loading={loading}
				value={referral === null ? "—" : formatSom(referral)}
				unit={referral === null ? undefined : "so'm"}
				onClick={() => go("/referral")}
				divided
			/>
		</div>
	);
}

interface StatColumnProps {
	icon: string;
	label: string;
	value: string;
	/** Shown on its own line under the value, so long amounts (1 250 000) still fit a third of the screen. */
	unit?: string;
	loading: boolean;
	onClick: () => void;
	/** Thin line on the left, between columns. */
	divided?: boolean;
}

function StatColumn({ icon, label, value, unit, loading, onClick, divided }: StatColumnProps) {
	return (
		<button
			type="button"
			onClick={onClick}
			className={cn(
				"flex min-w-0 flex-col items-center gap-0.5 px-1 active:opacity-60 transition-opacity",
				divided && "border-l border-black/10"
			)}
		>
			<Image src={icon} alt="" width={44} height={44} className="object-contain" priority sizes="44px" />
			<span className="mt-0.5 text-xs text-muted-foreground">{label}</span>
			{loading ? (
				<Skeleton className="mt-1 h-5 w-16 rounded-full" />
			) : (
				// Scales with the screen: 17px at 390px, 14px at 320px, so "12 345 678" still fits a third of a small phone.
				<span className="text-[clamp(14px,4.4vw,17px)] font-bold leading-tight whitespace-nowrap">{value}</span>
			)}
			{/* Same height with or without a unit, so the three values stay on one line. */}
			<span className="h-4 text-[11px] leading-4 text-muted-foreground">{loading ? "" : (unit ?? "")}</span>
		</button>
	);
}
