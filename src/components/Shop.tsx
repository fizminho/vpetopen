import { PRICE, ITEM_LABELS, purchase, type ItemId, type Wallet } from "../game/economy";

const IDS: ItemId[] = ["medicine", "treat", "decoration"];

export default function Shop({ wallet, onBuy }: { wallet: Wallet; onBuy: (w: Wallet) => void }) {
  return (
    <section aria-label="Shop" style={{ padding: "var(--space-4)", border: "2px solid var(--color-border)", borderRadius: "var(--radius-lg)", maxWidth: 560, fontSize: "var(--text-sm)" }}>
      <h2 style={{ fontSize: "var(--text-md)", marginTop: 0 }}>Shop · {wallet.credits} cr</h2>
      <div style={{ display: "grid", gap: "var(--space-2)" }}>
        {IDS.map((id) => (
          <div key={id} style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
            <span style={{ flex: 1 }}>
              {ITEM_LABELS[id]} — {PRICE[id]} cr
              {wallet.items[id] > 0 && <span style={{ color: "var(--color-text-muted)" }}> · owned: {wallet.items[id]}</span>}
            </span>
            <button
              type="button"
              disabled={wallet.credits < PRICE[id]}
              onClick={() => {
                const { wallet: next, ok } = purchase(wallet, id);
                if (ok) onBuy(next);
              }}
            >
              Buy {ITEM_LABELS[id].split(" ")[0]}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
