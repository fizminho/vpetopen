import { useEffect, useRef, useState } from "react";
import "./styles/tokens.css";
import "./styles/animations.css";
import TameFlow from "./components/TameFlow";
import DeviceScreen from "./components/DeviceScreen";
import type { Creature } from "./game/creature";
import { loadGame, saveGame, SAVE_VERSION } from "./game/persistence";
import { tickOffline, type OfflineReport } from "./game/offline";
import { emptyDex, recordSeen, recordTamed, type Dex } from "./game/dex";
import Bestiary from "./components/Bestiary";
import Roster from "./components/Roster";
import { newQuest, normalizeQuest, questDone, type Quest } from "./game/quest";
import { consume, emptyWallet, earn, type ItemId, type Wallet } from "./game/economy";
import Shop from "./components/Shop";
import ReflexGame from "./components/ReflexGame";
import ReminderToggle from "./components/ReminderToggle";
import EffectsToggle from "./components/EffectsToggle";
import Breeding from "./components/Breeding";
import Credits from "./components/Credits";
import AwayReport from "./components/AwayReport";
import Device from "./components/Device";
import { computeMood, MOODS } from "./game/mood";

/** Schedule window "creature-tick" events every minute, carrying the real
 * elapsed wall-clock time so stats decay even when the tab was asleep. */
function useCreatureClock() {
  const last = useRef(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = Date.now();
      const dt = now - last.current;
      last.current = now;
      window.dispatchEvent(new CustomEvent("creature-tick", { detail: dt }));
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);
}

/** LCD status strip: care icons + quest flag + a device clock. */
function StatusBar({ creature, quest }: { creature: Creature | null; quest: Quest }) {
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  );
  useEffect(() => {
    const id = window.setInterval(
      () => setClock(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })),
      30_000,
    );
    return () => window.clearInterval(id);
  }, []);
  const icons: string[] = [];
  if (creature) {
    if (creature.sick) icons.push("🤒");
    else icons.push(MOODS[computeMood(creature)].emote);
    if (creature.hunger < 25) icons.push("🍽");
    if (creature.energy < 25) icons.push("🥱");
  }
  if (creature && !questDone(quest)) icons.push("⚔");
  return (
    <div className="vp-status" aria-label="device status">
      <span aria-label={`status: ${icons.join(" ")}`}>
        {icons.map((i, k) => (
          <span key={k}>{i}</span>
        ))}
      </span>
      <span className="clock">{clock}</span>
    </div>
  );
}

export default function App() {
  useCreatureClock();
  const [saved] = useState(() => loadGame());
  const [pets, setPets] = useState<Creature[]>(() => saved?.pets ?? (saved?.creature ? [saved.creature] : []));
  const [active, setActive] = useState(() => saved?.activePet ?? 0);
  const partner: Creature | null = pets[active] ?? null;
  const setPartner = (c: Creature | null) => {
    if (c === null) return;
    setPets((ps) => ps.map((p, i) => (i === active ? c : p)));
  };
  const [away, setAway] = useState<OfflineReport | null>(null);
  const [dex, setDex] = useState<Dex>(() => saved?.dex ?? emptyDex());
  const [quest, setQuest] = useState<Quest>(() => saved?.quest ? normalizeQuest(saved.quest) : newQuest());
  const [wallet, setWallet] = useState<Wallet>(() => saved?.wallet ?? emptyWallet());

  // Gentle offline catch-up once on mount: decay while away is capped, reported.
  useEffect(() => {
    const save = saved;
    if (!save) return;
    const dt = Math.max(0, Date.now() - (save.lastSeen ?? Date.now()));
    const roster = save.pets ?? [save.creature];
    const activeIdx = Math.min(save.activePet ?? 0, roster.length - 1);
    const reports: OfflineReport[] = [];
    const caughtUp = roster.map((p, i) => {
      const r = tickOffline(p, dt);
      if (i === activeIdx && dt > 0) reports.push(r.report);
      return r.creature;
    });
    setPets(caughtUp);
    setActive(activeIdx);
    if (reports[0]) setAway(reports[0]);
  }, [saved]);

  useEffect(() => {
    if (partner) saveGame({ version: SAVE_VERSION, creature: partner, pets, activePet: active, dex, quest, wallet });
  }, [pets, active, dex, quest, wallet]);

  return (
    <Device
      status={<StatusBar creature={partner} quest={quest} />}
      main={
        partner ? (
          <DeviceScreen
            creature={partner}
            onChange={setPartner}
            decorations={wallet.items.decoration}
            wallet={wallet}
            onUseItem={(item: ItemId) => {
              const result = consume(wallet, item);
              if (!result.ok) return false;
              setWallet(result.wallet);
              return true;
            }}
            pets={pets}
            activeIndex={active}
            onSwitch={setActive}
          />
        ) : (
          <p style={{ margin: "8px 0" }}>no partner yet — open ⚔ battle to explore and tame one!</p>
        )
      }
      battle={
        <TameFlow
          key={active}
          initialCreature={partner ?? undefined}
          onCreatureChange={setPartner}
          onNewPet={(c) => {
            setPets((ps) => [...ps, c]);
            setActive(pets.length);
          }}
          onSeen={(id) => setDex((d) => recordSeen(d, id))}
          onTamed={(id, shiny) => setDex((d) => recordTamed(d, id, shiny))}
          quest={quest}
          onQuest={setQuest}
          onReward={(c) => setWallet((w) => earn(w, c))}
        />
      }
      dex={
        <>
          <Bestiary dex={dex} />
          <Roster />
        </>
      }
      shop={<Shop wallet={wallet} onBuy={setWallet} />}
      game={<ReflexGame onEarn={(c) => setWallet((w) => earn(w, c))} />}
      settings={
        <>
          {pets.length >= 2 && (
            <Breeding
              pets={pets}
              onBreed={(child, parents, pair) => {
                setPets((ps) => {
                  const next = [...ps];
                  next[pair[0]] = parents[0];
                  next[pair[1]] = parents[1];
                  return [...next, child];
                });
              }}
            />
          )}
          <section aria-label="Settings" style={{ fontSize: "var(--text-sm)", display: "grid", gap: "var(--space-2)" }}>
            <h2>Settings</h2>
            <EffectsToggle />
            <ReminderToggle creature={partner} />
          </section>
          <Credits />
        </>
      }
      away={
        away && (
          <AwayReport
            {...away}
            hours={away.awayHours}
            onDismiss={() => setAway(null)}
          />
        )
      }
    />
  );
}
