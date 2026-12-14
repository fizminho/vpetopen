import { SPECIES_LIST, evolutionLines, SPECIES } from "../data/species";

const ELEMENT_LABEL: Record<string, string> = {
  ember: "ember",
  verdant: "verdant",
  volt: "volt",
};

const LINE_NAME: Record<string, string> = {
  emberling: "Ember line",
  mosslit: "Verdant line",
  sparksqueak: "Volt line",
};

function Creature({ id }: { id: string }) {
  const s = SPECIES[id];
  return (
    <li
      style={{
        listStyle: "none",
        background: "var(--color-surface-alt)",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-md)",
        padding: "var(--space-3)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", width: "100%" }}>
        <img
          src={\`/sprites/creatures/\${s.spriteKey}.png\`}
          alt={\`\${s.name} sprite\`}
          width={32}
          height={32}
          style={{
            imageRendering: "pixelated",
            opacity: 0.45 + (s.stage / 4) * 0.55,
          }}
        />
        <div>
          <strong>{s.name}</strong>
          <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
            Stage {s.stage} · {ELEMENT_LABEL[s.element]} · power {s.basePower}
          </div>
        </div>
      </div>
    </li>
  );
}

export default function Roster() {
  return (
    <section aria-label="Species roster" style={{ padding: "var(--space-6)" }}>
      <h1 style={{ fontSize: "var(--text-2xl)", margin: "0 0 var(--space-2)" }}>Species roster</h1>
      <p style={{ color: "var(--color-text-muted)", marginTop: 0 }}>
        {SPECIES_LIST.length} original creatures across 3 evolution lines with their own pixel sprites.
      </p>
      {evolutionLines.map((line) => (
        <div key={LINE_NAME[line[0]]} style={{ marginBottom: "var(--space-6)" }}>
          <h2 style={{ fontSize: "var(--text-lg)" }}>{LINE_NAME[line[0]]}</h2>
          <ul style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "var(--space-2)", padding: 0, margin: 0 }}>
            {line.map((id) => (
              <Creature key={id} id={id} />
            ))}
          </ul>
        </div>
      ))}
      <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
        {SPECIES_LIST.length} species · final stages: Pyrolet, Mossel, Voltip
      </p>
    </section>
  );
}
