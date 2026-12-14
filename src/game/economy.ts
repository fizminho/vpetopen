/** Credits economy: earned from battles, quests and the mini-game; spent in
 * the shop on consumables and habitat decorations. */
export type ItemId = "medicine" | "treat" | "decoration";

export interface Wallet {
  credits: number;
  items: Record<ItemId, number>;
}

export const PRICE: Record<ItemId, number> = { medicine: 10, treat: 5, decoration: 25 };

export const ITEM_LABELS: Record<ItemId, string> = {
  medicine: "Medicine",
  treat: "Treat",
  decoration: "Habitat decoration",
};

export function emptyWallet(): Wallet {
  return { credits: 0, items: { medicine: 0, treat: 0, decoration: 0 } };
}

export function earn(w: Wallet, credits: number): Wallet {
  return { ...w, credits: w.credits + credits };
}

export function canAfford(w: Wallet, item: ItemId): boolean {
  return w.credits >= PRICE[item];
}

export function purchase(w: Wallet, item: ItemId): { wallet: Wallet; ok: boolean } {
  if (!canAfford(w, item)) return { wallet: w, ok: false };
  return { wallet: { credits: w.credits - PRICE[item], items: { ...w.items, [item]: w.items[item] + 1 } }, ok: true };
}

/** Consume one owned item. Failed use leaves the wallet untouched. */
export function consume(w: Wallet, item: ItemId): { wallet: Wallet; ok: boolean } {
  if (!Number.isSafeInteger(w.items[item]) || w.items[item] <= 0) return { wallet: w, ok: false };
  return { wallet: { ...w, items: { ...w.items, [item]: w.items[item] - 1 } }, ok: true };
}

/** Credits granted per activity. */
export const REWARDS = { wildWin: 5, questFight: 15, bossClear: 50 };
