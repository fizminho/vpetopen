/** Bestiary: every species ever seen in the field or tamed. */
export interface Dex {
  seen: string[];
  tamed: string[];
  shiny: string[];
}

export function emptyDex(): Dex {
  return { seen: [], tamed: [], shiny: [] };
}

function add(list: string[], id: string): string[] {
  return list.includes(id) ? list : [...list, id];
}

export function recordSeen(dex: Dex, speciesId: string): Dex {
  return { ...dex, seen: add(dex.seen, speciesId) };
}

export function recordTamed(dex: Dex, speciesId: string, shiny = false): Dex {
  return {
    seen: add(dex.seen, speciesId),
    tamed: add(dex.tamed, speciesId),
    shiny: shiny ? add(dex.shiny, speciesId) : dex.shiny,
  };
}
