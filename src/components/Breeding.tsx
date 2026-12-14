/** Breeding panel: pairs well-cared-for pets from the roster; the child
 * hatches into the roster. Eligibility + cost math live in game/breeding. */
import { SPECIES } from "../data/species";
import { breed, canBreed, eligiblePairs } from "../game/breeding";
import type { Rng } from "../game/taming";
import type { Creature } from "../game/creature";

export default function Breeding({
  pets,
  rng = Math.random,
  onBreed,
}: {
  pets: Creature[];
  rng?: Rng;
  /** Receives the child and the updated parents (by index). */
  onBreed?: (child: Creature, parents: [Creature, Creature], pair: [number, number]) => void;
}) {
  const pairs = eligiblePairs(pets);
  return (
    <section aria-label="Breeding" style={{ padding: "var(--space-4)", border: "2px solid var(--color-border)", borderRadius: "var(--radius-lg)", maxWidth: 560, fontSize: "var(--text-sm)" }}>
      <h2 style={{ fontSize: "var(--text-md)", marginTop: 0 }}>Breeding</h2>
      <p style={{ margin: "0 0 var(--space-2)", color: "var(--color-text-muted)" }}>
        Two healthy, loyal pets (loyalty ≥ 80) can raise an egg. The child starts at stage 1 of one parent's line.
      </p>
      {pets.length < 2 && <p style={{ margin: 0, color: "var(--color-text-muted)" }}>Tame more creatures to breed.</p>}
      {pets.length >= 2 && pairs.length === 0 && (
        <p style={{ margin: 0, color: "var(--color-text-muted)" }}>No pair is ready — raise two pets to loyalty ≥ 80.</p>
      )}
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "var(--space-2)" }}>
        {pairs.map(([i, j]) => {
          const a = pets[i];
          const b = pets[j];
          return (
            <li key={`${i}-${j}`} style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
              <span style={{ flex: 1 }}>
                {SPECIES[a.speciesId].name} ({Math.round(a.loyalty)}) × {SPECIES[b.speciesId].name} ({Math.round(b.loyalty)})
              </span>
              <button
                type="button"
                disabled={!canBreed(a, b)}
                onClick={() => {
                  const r = breed(a, b, rng);
                  if (r.ok && r.child && r.parents) onBreed?.(r.child, r.parents, [i, j]);
                }}
              >
                Breed
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
