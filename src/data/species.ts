/** Species data: 12 original creatures in 3 evolution lines.
 * All creatures are original designs; no Digimon/Pokémon derivatives.
 * spriteKey refers to code-drawn pixel sprites (16x16 or 32x32). */

export type Element = "ember" | "verdant" | "volt";

export interface Species {
  id: string;
  name: string;
  stage: number; // 1..4 within its line
  element: Element;
  /** null for the final stage */
  evolvesInto: string | null;
  /** requirement to evolve: loyalty >= X and battles won >= Y */
  evolveNeeds: { loyalty: number; wins: number } | null;
  basePower: number;
  spriteKey: string;
  /** Care-based branch targets (stage 2 only): the first requirement set
   * satisfied by the care history wins; otherwise the default evolvesInto. */
  branches?: Branch[];
}

export interface Branch {
  into: string;
  requires: { trainsAtLeast?: number; playsAtLeast?: number; sicknessesAtMost?: number };
}

const EMBER: Species[] = [
  { id: "emberling", name: "Emberling", stage: 1, element: "ember", evolvesInto: "cinderfur", evolveNeeds: { loyalty: 40, wins: 3 }, basePower: 8, spriteKey: "emberling" },
  { id: "cinderfur", name: "Cinderfur", stage: 2, element: "ember", evolvesInto: "blazeback", evolveNeeds: { loyalty: 55, wins: 8 }, basePower: 14, spriteKey: "cinderfur", branches: [{ into: "cindervale", requires: { playsAtLeast: 10, sicknessesAtMost: 0 } }] },
  { id: "cindervale", name: "Cindervale", stage: 3, element: "ember", evolvesInto: "pyrolet", evolveNeeds: { loyalty: 70, wins: 15 }, basePower: 20, spriteKey: "cindervale" },
  { id: "blazeback", name: "Blazeback", stage: 3, element: "ember", evolvesInto: "pyrolet", evolveNeeds: { loyalty: 70, wins: 15 }, basePower: 22, spriteKey: "blazeback" },
  { id: "pyrolet", name: "Pyrolet", stage: 4, element: "ember", evolvesInto: null, evolveNeeds: null, basePower: 34, spriteKey: "pyrolet" },
];

const VERDANT: Species[] = [
  { id: "mosslit", name: "Mosslit", stage: 1, element: "verdant", evolvesInto: "sproutle", evolveNeeds: { loyalty: 40, wins: 3 }, basePower: 7, spriteKey: "mosslit" },
  { id: "sproutle", name: "Sproutle", stage: 2, element: "verdant", evolvesInto: "barkhorn", evolveNeeds: { loyalty: 55, wins: 8 }, basePower: 13, spriteKey: "sproutle", branches: [{ into: "thicketram", requires: { playsAtLeast: 10, sicknessesAtMost: 0 } }] },
  { id: "thicketram", name: "Thicketram", stage: 3, element: "verdant", evolvesInto: "mossel", evolveNeeds: { loyalty: 70, wins: 15 }, basePower: 19, spriteKey: "thicketram" },
  { id: "barkhorn", name: "Barkhorn", stage: 3, element: "verdant", evolvesInto: "mossel", evolveNeeds: { loyalty: 70, wins: 15 }, basePower: 21, spriteKey: "barkhorn" },
  { id: "mossel", name: "Mossel", stage: 4, element: "verdant", evolvesInto: null, evolveNeeds: null, basePower: 33, spriteKey: "mossel" },
];

const VOLT: Species[] = [
  { id: "sparksqueak", name: "Sparksqueak", stage: 1, element: "volt", evolvesInto: "jolthare", evolveNeeds: { loyalty: 40, wins: 3 }, basePower: 9, spriteKey: "sparksqueak" },
  { id: "jolthare", name: "Jolthare", stage: 2, element: "volt", evolvesInto: "stormbeak", evolveNeeds: { loyalty: 55, wins: 8 }, basePower: 15, spriteKey: "jolthare", branches: [{ into: "thunderope", requires: { playsAtLeast: 10, sicknessesAtMost: 0 } }] },
  { id: "thunderope", name: "Thunderope", stage: 3, element: "volt", evolvesInto: "voltip", evolveNeeds: { loyalty: 70, wins: 15 }, basePower: 21, spriteKey: "thunderope" },
  { id: "stormbeak", name: "Stormbeak", stage: 3, element: "volt", evolvesInto: "voltip", evolveNeeds: { loyalty: 70, wins: 15 }, basePower: 23, spriteKey: "stormbeak" },
  { id: "voltip", name: "Voltip", stage: 4, element: "volt", evolvesInto: null, evolveNeeds: null, basePower: 35, spriteKey: "voltip" },
];

export const SPECIES_LIST: Species[] = [...EMBER, ...VERDANT, ...VOLT];

export const SPECIES: Record<string, Species> = Object.fromEntries(
  SPECIES_LIST.map((s) => [s.id, s]),
);

export const SPECIES_IDS: string[] = SPECIES_LIST.map((s) => s.id);

/** One chain per line, stage 1 -> final. */
export const evolutionLines: string[][] = [EMBER, VERDANT, VOLT].map((line) =>
  line.map((s) => s.id),
);
