import { formatSom } from "./format";

/**
 * The customer's two bonus balances from 1C.
 *
 * 1C splits them since December 2026: `bonusOstatok` is cashback earned on payments and
 * `RefbonusOstatok` (capital R, as 1C sends it) is the bonus earned through referrals.
 * A missing or non-numeric value is `null`, not 0: sessions cached before the split have no
 * `RefbonusOstatok` yet, and telling a customer they have 0 so'm when we simply don't know is
 * wrong (REVIEW.md: a missing 1C field must not read as an answer).
 */
export interface BonusBalances {
	cashback: number | null;
	referral: number | null;
}

function amount(value: unknown): number | null {
	return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function bonusBalances(data: { bonusOstatok?: unknown; RefbonusOstatok?: unknown } | null | undefined): BonusBalances {
	return {
		cashback: amount(data?.bonusOstatok),
		referral: amount(data?.RefbonusOstatok)
	};
}

/** "45 600 so'm", or "—" while the balance is unknown. */
export function bonusLabel(value: number | null): string {
	return value === null ? "—" : `${formatSom(value)} so'm`;
}
