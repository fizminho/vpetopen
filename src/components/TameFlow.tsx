import { useEffect, useRef, useState } from "react";
import { rollWildEncounter, attemptTame, captureChance, type WildEncounter, type Rng } from "../game/taming";
import { SPECIES } from "../data/species";
import { canEvolve, evolve } from "../game/evolution";
import { newBattle, resolveTurn, type BattleState } from "../game/battle";
import { recordWin } from "../game/creature";
import { BATTLE_ORDERS } from "../game/battle";
import { questEnemy, advanceQuest, questDone, newQuest, type Quest } from "../game/quest";
import { REWARDS } from "../game/economy";
import GingerSprite from "./GingerSprite";
import CreatureSprite from "./CreatureSprite";
import BattleJuice, { useJuice, juiceContainerClass, Flash } from "./BattleJuice";
import { loadSettings } from "../game/settings";
import type { Creature } from "../game/creature";

type Phase =
  | { kind: "idle" }
  | { kind: "encounter"; wild: WildEncounter }
  | { kind: "tamed"; creature: Creature }
  | { kind: "battle"; creature: Creature; battle: BattleState; lastAction?: string; isQuest?: boolean }
  | { kind: "escaped"; wild: WildEncounter };

export default function TameFlow({
  rng = Math.random,
  initialCreature,
  onCreatureChange,
  onNewPet,
  onSeen,
  onTamed,
  quest,
  onQuest,
  onReward,
}: {
  rng?: Rng;
  initialCreature?: Creature;
  onCreatureChange?: (c: Creature) => void;
  /** A newly tamed creature joins the roster (v4 multi-pet). */
  onNewPet?: (c: Creature) => void;
  onSeen?: (speciesId: string) => void;
  onTamed?: (speciesId: string, shiny: boolean) => void;
  quest?: Quest;
  onQuest?: (q: Quest) => void;
  onReward?: (credits: number) => void;
}) {
  const [phase, setPhase] = useState<Phase>(initialCreature ? { kind: "tamed", creature: initialCreature } : { kind: "idle" });
  // Track the last parent-owned value we synchronized. This avoids replacing
  // a local evolution with an unchanged prop, while still applying updates that
  // arrive during a battle when the player returns to the partner view.
  const lastSyncedCreature = useRef(initialCreature);
  useEffect(() => {
    if (initialCreature && phase.kind === "tamed" && initialCreature !== lastSyncedCreature.current) {
      lastSyncedCreature.current = initialCreature;
      setPhase({ kind: "tamed", creature: initialCreature });
    }
  }, [initialCreature, phase.kind]);

  const reduceEffects = loadSettings(localStorage.getItem("taming-app-settings")).reduceEffects;
  const battleTurn = phase.kind === "battle" ? phase.battle.lastTurn : undefined;
  const juice = useJuice(battleTurn, reduceEffects);

  const explore = () => {
    const wild = rollWildEncounter(rng);
    onSeen?.(wild.speciesId);
    setPhase({ kind: "encounter", wild });
  };
  const tryTame = (wild: WildEncounter) => {
    const result = attemptTame(wild, rng);
    if (result.success && result.creature) {
      setPhase({ kind: "tamed", creature: result.creature });
      if (onNewPet) onNewPet(result.creature);
      else onCreatureChange?.(result.creature);
      onTamed?.(wild.speciesId, result.creature.shiny === true);
    }
    else setPhase({ kind: "escaped", wild });
  };

  return (
    <section aria-label="Taming" style={{ padding: "var(--space-4)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", maxWidth: 480 }}>
      <h2 style={{ fontSize: "var(--text-lg)", margin: "0 0 var(--space-3)" }}>Taming</h2>

      {phase.kind === "idle" && (
        <button type="button" onClick={explore}>Explore the field</button>
      )}

      {phase.kind === "encounter" && (
        <div>
          <EncounterCard wild={phase.wild} />
          <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-3)" }}>
            <button type="button" onClick={() => tryTame(phase.wild)}>Attempt tame</button>
            <button type="button" onClick={explore}>Run away</button>
          </div>
        </div>
      )}

      {phase.kind === "escaped" && (
        <div>
          <p style={{ color: "var(--color-error)" }}>
            The wild {SPECIES[phase.wild.speciesId].name} broke free!
          </p>
          <button type="button" onClick={explore}>Explore the field</button>
        </div>
      )}

      {phase.kind === "battle" && (
        <div {...juiceContainerClass(juice)}>
          <Flash juice={juice} />
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)" }}>
            <div style={{ width: 128, height: 128, overflow: "hidden" }}>
              <GingerSprite anim={phase.lastAction === "attack" ? "attack" : "idle"} frame={0} />
            </div>
            {!phase.battle.over && (
              <CreatureSprite
                spriteKey={SPECIES[phase.battle.enemy.speciesId].spriteKey}
                label="enemy"
                scale={5}
              />
            )}
          </div>
          <BattleJuice juice={juice} />
          <p style={{ fontWeight: 600 }}>
            {phase.battle.over
              ? phase.battle.victory
                ? `Victory! ${SPECIES[phase.creature.speciesId].name} wins the battle.`
                : `${SPECIES[phase.creature.speciesId].name} was defeated...`
              : `Battling wild ${SPECIES[phase.battle.enemy.speciesId].name}`}
          </p>
          <div style={{ display: "grid", gap: "var(--space-1)", fontSize: "var(--text-sm)" }}>
            <label>
              Enemy HP
              <div role="status" aria-label="enemy hp" style={{ fontWeight: 600 }}>{phase.battle.enemyHp}</div>
            </label>
            <label>
              Partner HP
              <div role="status" aria-label="partner hp" style={{ fontWeight: 600 }}>{phase.battle.partnerHp}</div>
            </label>
            {phase.battle.charge > 0 && (
              <label>
                Charge {Math.round(phase.battle.charge * 100)}%
                <div role="status" aria-label="charge" style={{ fontWeight: 600 }}>⚡ {phase.battle.charge >= 1 ? "READY" : `${Math.round(phase.battle.charge * 100)}%`}</div>
              </label>
            )}
          </div>
          {!phase.battle.over && (
            <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-3)" }}>
              {(Object.keys(BATTLE_ORDERS) as Array<keyof typeof BATTLE_ORDERS>).map((order) => (
                <button key={order} type="button" disabled={!!juice && juice.fb.hitstopMs > 0} onClick={() => {
                  const next = resolveTurn(phase.battle, order, rng);
                  const creature = next.over && next.victory ? recordWin(initialCreature ?? phase.creature) : phase.creature;
                  if (creature !== phase.creature) onCreatureChange?.(creature);
                  if (phase.isQuest && onQuest && next.over && next.victory) {
                    const q = advanceQuest(quest ?? newQuest(), true);
                    onQuest(q);
                    onReward?.(questEnemy(quest?.fight ?? 0).boss ? REWARDS.bossClear : REWARDS.questFight);
                  } else if (next.over && next.victory) {
                    onReward?.(REWARDS.wildWin);
                  }
                  setPhase({ kind: "battle", creature, battle: next, lastAction: "attack" });
                }}>{BATTLE_ORDERS[order].label}</button>
              ))}
            </div>
          )}
          <div aria-label="battle log" style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", margin: "var(--space-2) 0 0" }}>
            {phase.battle.log.slice(-3).map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
          {phase.battle.over && (
            <button type="button" style={{ marginTop: "var(--space-3)" }} onClick={() => setPhase({ kind: "tamed", creature: phase.creature })}>
              Back to partner
            </button>
          )}
        </div>
      )}

      {phase.kind === "tamed" && (
        <div>
          <p style={{ color: "var(--color-success)" }}>
            Tamed! {SPECIES[phase.creature.speciesId].name} is now your partner.
          </p>
          <div style={{ marginBottom: "var(--space-2)" }}>
            <CreatureSprite spriteKey={SPECIES[phase.creature.speciesId].spriteKey} label="partner" scale={4} shiny={phase.creature.shiny} />
          </div>
          <dl style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "0 var(--space-3)", margin: 0 }}>
            <dt>Hunger</dt><dd style={{ margin: 0 }}>{Math.round(phase.creature.hunger)}</dd>
            <dt>Energy</dt><dd style={{ margin: 0 }}>{Math.round(phase.creature.energy)}</dd>
            <dt>Loyalty</dt><dd style={{ margin: 0 }}>{Math.round(phase.creature.loyalty)}</dd>
            <dt>Power</dt><dd style={{ margin: 0 }}>{phase.creature.basePower}</dd>
          </dl>
          <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-3)" }}>
            <button type="button" onClick={() => setPhase({ kind: "battle", creature: phase.creature, battle: newBattle(phase.creature, rollWildEncounter(rng)), lastAction: undefined })}>
              Battle a wild creature
            </button>
            {quest && !questDone(quest) && (
              <button type="button" onClick={() => setPhase({ kind: "battle", creature: phase.creature, battle: newBattle(phase.creature, questEnemy(quest.fight)), lastAction: undefined, isQuest: true })}>
                Coliseum fight {quest.fight + 1}/3
              </button>
            )}
            {canEvolve(phase.creature) && (
              <button type="button" onClick={() => {
                const next = evolve(phase.creature);
                if (next) {
                setPhase({ kind: "tamed", creature: next });
                onCreatureChange?.(next);
              }
              }}>
                Evolve!
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function EncounterCard({ wild }: { wild: WildEncounter }) {
  const species = SPECIES[wild.speciesId];
  const pct = Math.round(captureChance(wild) * 100);
  return (
    <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
      <CreatureSprite spriteKey={species.spriteKey} label={`wild ${species.name}`} scale={4} shiny={wild.shiny} />
      <div>
        <strong>Wild {species.name}</strong> appeared!
        <div style={{ fontSize: "var(--text-sm)", color: "var(--color-text-muted)" }}>
          Stage {species.stage} · power {wild.basePower}
        </div>
        <div style={{ fontSize: "var(--text-sm)" }}>Capture chance: {pct}%</div>
      </div>
    </div>
  );
}
