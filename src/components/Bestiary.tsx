import { SPECIES_LIST } from "../data/species";
import type { Dex } from "../game/dex";

export default function Bestiary({ dex }: { dex: Dex }) {
  return (
    <section
      aria-label="Bestiary"
      style={{
        padding: "var(--space-4)",
        border: "2px solid var(--color-border)",
        borderRadius: "var(--radius-lg)",
        maxWidth: 560,
        fontSize: "var(--text-sm)",
      }}
    >
      <h2 style={{ fontSize: "var(--text-md)", marginTop: 0 }}>
        Bestiary ({dex.tamed.length}/{SPECIES_LIST.length} tamed)
      </h2>
      <ul style={{ margin: 0, paddingLeft: "var(--space-4)", lineHeight: 1.9 }}>
        {SPECIES_LIST.map((s) => {
          const tamed = dex.tamed.includes(s.id);
          const seen = dex.seen.includes(s.id);
          const shiny = dex.shiny?.includes(s.id) ?? false;
          return (
            <li key={s.id}>
              {shiny && "✨ "}
              {tamed ? (
                <strong>{s.name}</strong>
              ) : seen ? (
                s.name
              ) : (
                <span style={{ color: "var(--color-text-muted)" }}>???</span>
              )}{" "}
              <span style={{ color: "var(--color-text-muted)" }}>
                stage {s.stage} · {tamed ? "tamed" : seen ? "seen in the field" : "not yet seen"}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
