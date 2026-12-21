"use client";

import { BadgeCheckIcon, UserIcon } from "lucide-react";
import { SectionCard } from "@/components/common/section-card";
import { Link } from "@/components/common/link";
import { RegisterPromptCard } from "@/components/common/register-prompt-card";
import { UserLoadError } from "@/components/common/user-load-error";
import { BonusCard } from "@/components/common/bonus-card";
import { LevelChip, ProfileStats, customerName } from "@/components/common/profile";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser } from "@/hooks/useUser";
import { useTelegram } from "@/hooks/useTelegram";
import { useTelegramBackButton } from "@/hooks/useTelegramBackButton";
import { useFavoriteIds } from "@/hooks/useFavorites";
import { cn } from "@/lib/utils";

/** Avatar ring per 1C level, same colours as the home header. */
const TIER_RING: Record<string, string> = {
	Silver: "ring-slate-300",
	Gold: "ring-[#be9941]",
	Diamond: "ring-sky-300"
};

export default function ProfilePage() {
	const { data, loading, error } = useUser();
	const tg = useTelegram();

	useTelegramBackButton();

	const tgUser = tg?.initDataUnsafe?.user;
	const verified = data?.code === 0;
	// useUser maps 404 (not a customer) to data: null with no error, so error without data is a failed call.
	const failed = !loading && !data && Boolean(error);

	return (
		// gap-3 on top of each section's my-2: the page stacks 6 sections, and 16px between them read as one block.
		<div className="pt-3 flex flex-col gap-3">
			<ProfileHero data={verified ? data : null} loading={loading || failed} />

			{/* Shows its own skeletons while loading and nothing for non-customers. */}
			{/* Margin on a wrapper, not on the grid: ProfileStats is w-full, and w-full plus mx-2 is
			    16px wider than the screen, which made the whole page scroll sideways. */}
			<div className="mx-2 my-2">
				<ProfileStats />
			</div>

			{verified ? (
				<>
					{/* Same gate as the home screen: ASLZAR customers only. */}
					{data.contractFirst === true && data.bonusToken ? <BonusCard /> : null}
					<Activity data={data} />
					<PersonalData data={data} />
				</>
			) : failed ? (
				<UserLoadError />
			) : !loading ? (
				<RegisterPromptCard />
			) : null}

			<SectionCard iconImage="/icons/user.webp" title="Telegram hisobi">
				<dl className="flex flex-col gap-2 text-sm">
					{tgUser?.username ? <Row label="Username" value={`@${tgUser.username}`} /> : null}
					<Row label="Telegram ID" value={tgUser?.id ? String(tgUser.id) : "—"} />
					{tgUser?.language_code ? <Row label="Til" value={tgUser.language_code} /> : null}
				</dl>
			</SectionCard>
		</div>
	);
}

/* eslint-disable @typescript-eslint/no-explicit-any -- useUser() returns the raw 1C payload untyped */

function ProfileHero({ data, loading }: { data: any | null; loading: boolean }) {
	const tg = useTelegram();
	const tgUser = tg?.initDataUnsafe?.user;
	const uroven: string | null = data?.bonusInfo?.uroven ?? null;

	// 1C name first: it is the customer's legal name. Telegram's is the fallback for non-customers.
	const fullName = customerName(data, tgUser);
	// Same source as the title, so "Aliyev Vali" never sits over a "J" from the Telegram name.
	const initials = fullName
		.split(/\s+/)
		.slice(0, 2)
		.map((part) => part.charAt(0))
		.filter(Boolean)
		.join("")
		.toUpperCase();

	return (
		<div className="mx-2 mt-2 mb-2 flex flex-col items-center gap-2 text-center">
			<Avatar
				className={cn(
					"size-24 ring-[3px] ring-offset-4 ring-offset-background",
					uroven ? (TIER_RING[uroven] ?? "ring-border") : "ring-border"
				)}
			>
				<AvatarImage src={tgUser?.photo_url || ""} alt={fullName || "Profil"} />
				<AvatarFallback className="bg-[#be9941]/15 text-[#be9941] text-3xl font-semibold">
					{initials || <UserIcon className="size-10" />}
				</AvatarFallback>
			</Avatar>

			{/* Badge inline, so on a long name that wraps it follows the last word instead of standing apart. */}
			<h1 className="mt-2 max-w-full text-2xl font-bold leading-tight text-balance break-words">
				{fullName || "Mehmon"}
				{data && (
					<BadgeCheckIcon aria-label="Tasdiqlangan mijoz" className="ml-1.5 inline-block size-6 align-[-4px] fill-blue-500 text-white" />
				)}
			</h1>

			{/* The level used to be a stat card; it now sits under the name, as on the home screen. */}
			{uroven && <LevelChip level={uroven} />}
			{!loading && !data && <span className="text-sm text-muted-foreground">ASLZAR mijozi emas</span>}
		</div>
	);
}

function Activity({ data }: { data: any }) {
	const { count: favorites } = useFavoriteIds();
	const active: number = data.contract?.active ?? 0;
	const ended: number = data.contract?.ended ?? 0;
	const referralLimit = typeof data.referralLimit === "number" ? data.referralLimit : null;

	const title = (label: string, value: string) => (
		<span className="flex w-full items-center justify-between gap-2">
			{label}
			<span className="text-sm font-normal text-muted-foreground">{value}</span>
		</span>
	);

	return (
		<SectionCard iconImage="/icons/star-folder.webp" title="Faoliyat" bare>
			<div className="-mx-2">
				<Link
					title={title("Shartnomalar", ended ? `${active} faol, ${ended} yopilgan` : `${active} faol`)}
					href="/finance"
					iconImage="/icons/contract.webp"
				/>
				<Link
					title={title(
						"Takliflar",
						referralLimit !== null ? `${data.referalCount ?? 0} / ${referralLimit}` : `${data.referalCount ?? 0} ta`
					)}
					href="/referral"
					iconImage="/icons/user.webp"
				/>
				<Link title={title("Sevimlilar", `${favorites} ta`)} href="/catalog?favorites=1" iconImage="/icons/ring.webp" />
			</div>
		</SectionCard>
	);
}

function PersonalData({ data }: { data: any }) {
	const branch: string | null = data.suboffice || data.lastContractBranch || null;
	return (
		<SectionCard iconImage="/icons/user-info.webp" title="Shaxsiy ma'lumotlar">
			<dl className="flex flex-col gap-2 text-sm">
				<Row label="FIO" value={[data.familiya, data.imya, data.otchestvo].filter(Boolean).join(" ")} />
				{data.clientId ? <Row label="Mijoz ID" value={String(data.clientId)} /> : null}
				<Row label="Telefon" value={data.phone} />
				{branch ? <Row label="Filial" value={branch} /> : null}
				{data.inn ? <Row label="STIR" value={data.inn} /> : null}
			</dl>
		</SectionCard>
	);
}

/* eslint-enable @typescript-eslint/no-explicit-any */

function Row({ label, value }: { label: string; value: string }) {
	return (
		<div className="flex items-start justify-between gap-4 border-b border-border/60 pb-2 last:border-0 last:pb-0">
			<dt className="text-muted-foreground">{label}</dt>
			<dd className="text-right font-medium break-all">{value}</dd>
		</div>
	);
}
