export interface QuickTagItem {
  id: string;
  labelKey: string;
  query: string;
}

export interface TagGroup {
  id: string;
  labelKey: string;
  tags: QuickTagItem[];
}

function tag(id: string, query: string): QuickTagItem {
  return { id, labelKey: `tag${id[0].toUpperCase()}${id.slice(1)}`, query };
}

/** Every search tag, keyed by id. Queries are model-search keywords. */
export const TAGS = {
  all: tag("all", ""),
  desk: tag("desk", "desk"),
  organizer: tag("organizer", "organizer"),
  phone: tag("phone", "phone stand"),
  planter: tag("planter", "planter"),
  cable: tag("cable", "cable"),
  gadget: tag("gadget", "fidget"),
  art: tag("art", "sculpture"),
  tools: tag("tools", "tool"),
  home: tag("home", "kitchen"),
  ornament: tag("ornament", "christmas ornament"),
  keychain: tag("keychain", "keychain"),
  articulated: tag("articulated", "articulated"),
  gridfinity: tag("gridfinity", "gridfinity"),
  vase: tag("vase", "vase"),
  lamp: tag("lamp", "lamp"),
  hook: tag("hook", "wall hook"),
  bathroom: tag("bathroom", "bathroom"),
  headphone: tag("headphone", "headphone stand"),
  controller: tag("controller", "controller holder"),
  pen: tag("pen", "pen holder"),
  laptop: tag("laptop", "laptop stand"),
  birdFeeder: tag("birdFeeder", "bird feeder"),
  garden: tag("garden", "garden"),
  boardGame: tag("boardGame", "board game"),
  puzzle: tag("puzzle", "puzzle"),
  dice: tag("dice", "dice tower"),
  wallArt: tag("wallArt", "wall art"),
  figurine: tag("figurine", "figurine"),
  pegboard: tag("pegboard", "pegboard"),
  pet: tag("pet", "pet"),
  jewelry: tag("jewelry", "jewelry"),
  car: tag("car", "car accessories"),
  cosplay: tag("cosplay", "cosplay"),
} satisfies Record<string, QuickTagItem>;

/** Shown in the always-visible tag row. */
export const POPULAR_TAGS: QuickTagItem[] = [
  TAGS.all, TAGS.desk, TAGS.organizer, TAGS.phone, TAGS.planter, TAGS.cable, TAGS.gadget,
  TAGS.articulated, TAGS.ornament, TAGS.keychain, TAGS.art, TAGS.tools, TAGS.home, TAGS.gridfinity,
];

/** Full tag directory, grouped by theme. */
export const TAG_GROUPS: TagGroup[] = [
  { id: "home", labelKey: "groupHome", tags: [TAGS.home, TAGS.bathroom, TAGS.hook, TAGS.vase, TAGS.lamp, TAGS.planter] },
  { id: "desk", labelKey: "groupDesk", tags: [TAGS.desk, TAGS.organizer, TAGS.phone, TAGS.cable, TAGS.headphone, TAGS.laptop, TAGS.pen, TAGS.controller] },
  { id: "workshop", labelKey: "groupWorkshop", tags: [TAGS.tools, TAGS.gridfinity, TAGS.pegboard, TAGS.car] },
  { id: "play", labelKey: "groupPlay", tags: [TAGS.gadget, TAGS.articulated, TAGS.boardGame, TAGS.puzzle, TAGS.dice] },
  { id: "decor", labelKey: "groupDecor", tags: [TAGS.art, TAGS.figurine, TAGS.wallArt, TAGS.ornament] },
  { id: "outdoor", labelKey: "groupOutdoor", tags: [TAGS.garden, TAGS.birdFeeder, TAGS.pet] },
  { id: "gifts", labelKey: "groupGifts", tags: [TAGS.keychain, TAGS.jewelry, TAGS.cosplay] },
];

/** Exact match only, so "desk organizer" does not light up both Desk and Organizers. */
export function isTagActive(tag: QuickTagItem, keyword: string) {
  return keyword.trim().toLowerCase() === tag.query.toLowerCase();
}

export function tagHref(tag: QuickTagItem, sort: string) {
  return tag.query ? `/shop?q=${encodeURIComponent(tag.query)}&sort=${sort}` : `/shop?sort=${sort}`;
}
