import { describe, it, expect } from "vitest";
import { emptyWallet, earn, purchase, consume, PRICE, canAfford, type Wallet } from "../src/game/economy";
import { render, screen, fireEvent } from "@testing-library/react";
import Shop from "../src/components/Shop";

describe("wallet", () => {
  it("starts at zero credits with no items", () => {
    expect(emptyWallet()).toEqual({ credits: 0, items: { medicine: 0, treat: 0, decoration: 0 } });
  });
  it("earns credits", () => {
    expect(earn(emptyWallet(), 12).credits).toBe(12);
  });
  it("prices are set", () => {
    expect(PRICE.medicine).toBe(10);
    expect(PRICE.treat).toBe(5);
    expect(PRICE.decoration).toBe(25);
  });
  it("purchase deducts credits and adds the item", () => {
    const w = earn(emptyWallet(), 10);
    const { wallet, ok } = purchase(w, "medicine");
    expect(ok).toBe(true);
    expect(wallet.credits).toBe(0);
    expect(wallet.items.medicine).toBe(1);
  });
  it("refuses purchases you cannot afford", () => {
    const { wallet, ok } = purchase(emptyWallet(), "treat");
    expect(ok).toBe(false);
    expect(wallet).toEqual(emptyWallet());
    expect(canAfford(emptyWallet(), "treat")).toBe(false);
  });
  it("consumes one owned item and refuses an empty inventory", () => {
    const owned = { ...emptyWallet(), items: { medicine: 1, treat: 2, decoration: 0 } };
    const used = consume(owned, "medicine");
    expect(used.ok).toBe(true);
    expect(used.wallet.items.medicine).toBe(0);
    expect(consume(used.wallet, "medicine")).toEqual({ wallet: used.wallet, ok: false });
  });
});

describe("Shop", () => {
  it("renders prices, buys an item and reports it", () => {
    let wallet: Wallet = earn(emptyWallet(), 10);
    const onBuy = (w: Wallet) => { wallet = w; };
    const { rerender } = render(<Shop wallet={wallet} onBuy={onBuy} />);
    expect(screen.getByRole("button", { name: /buy medicine/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /buy medicine/i }));
    expect(wallet.items.medicine).toBe(1);
    rerender(<Shop wallet={wallet} onBuy={onBuy} />);
    expect(screen.getByText(/owned: 1/i)).toBeInTheDocument();
  });
});
