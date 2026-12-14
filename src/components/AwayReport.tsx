/** "While you were away" summary shown once per session after an offline catch-up. */
export default function AwayReport(props: {
  hours: number;
  hungerLost: number;
  energyLost: number;
  energyRecovered?: number;
  loyaltyLost: number;
  events: string[];
  onDismiss: () => void;
}) {
  const { hours, hungerLost, energyLost, energyRecovered = 0, loyaltyLost, events, onDismiss } = props;
  const h = Math.round(hours * 10) / 10;
  return (
    <section
      aria-label="Away report"
      style={{
        padding: "var(--space-3)",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-md)",
        fontSize: "var(--text-sm)",
        display: "grid",
        gap: "var(--space-2)",
      }}
    >
      <strong>While you were away ({h}h)</strong>
      <ul style={{ margin: 0, paddingLeft: "var(--space-4)" }}>
        <li>Hunger −{Math.round(hungerLost)}</li>
        {energyRecovered > 0
          ? <li>Energy +{Math.round(energyRecovered)} recovered</li>
          : <li>Energy −{Math.round(energyLost)}</li>}
        <li>Loyalty −{Math.round(loyaltyLost)}</li>
        {events.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ul>
      <button type="button" onClick={onDismiss} style={{ justifySelf: "start" }}>
        Ok
      </button>
    </section>
  );
}
