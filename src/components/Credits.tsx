export default function Credits() {
  return (
    <section
      aria-label="Credits"
      style={{
        padding: "var(--space-4)",
        borderTop: "1px solid var(--color-border)",
        fontSize: "var(--text-xs)",
        color: "var(--color-text-muted)",
        maxWidth: 640,
      }}
    >
      <h2 style={{ fontSize: "var(--text-sm)", color: "var(--color-text)" }}>Credits &amp; licences</h2>
      <ul style={{ margin: 0, paddingLeft: "var(--space-4)", lineHeight: 1.8 }}>
        <li>
          <strong>Combat art:</strong> &ldquo;Ginger the Shieldmaiden&rdquo; by Emcee Flesher, CC-BY 4.0 —{" "}
          <a href="https://opengameart.org/content/ginger-the-shieldmaiden" style={{ color: "var(--color-primary)" }}>
            opengameart.org/content/ginger-the-shieldmaiden
          </a>{" "}
          (sheet arrangement by Calyad, used unchanged).
        </li>
        <li>
          <strong>Heroine base:</strong> &ldquo;Girl Run, Idle, and Jump&rdquo; from The Open Bundle, sheets compiled by Jesper Oskarsson, CC0-1.0
          (no attribution required; credited anyway). Walk, hurt, attack and dance frames are generated from the CC0 base.
        </li>
        <li>
          <strong>Creatures:</strong> all 12 species are original designs and original pixel sprites (code-drawn, no existing IP).
        </li>
      </ul>
    </section>
  );
}
