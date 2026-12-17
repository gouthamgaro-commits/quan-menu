// Store designs. A design is how a store is built and how it behaves: its header and menu,
// homepage layout, product cards, section titles, buttons, product photos and footer, and
// the colours and fonts that suit it. The colours and fonts stay the store's own choice
// (lib/theme.ts); a design suggests them. Every store picks one, and can mix in a few parts
// of another (DesignOptions), so no two stores need to look alike.
import {
  BODY_FONTS,
  HEADING_FONTS,
  isBodyFont,
  isHeadingFont,
  paletteByKey,
  PALETTES,
  type BodyFont,
  type HeadingFont,
  type ThemeColors,
} from "./theme";

export const DESIGN_KEYS = ["atelier", "nordic", "bazaar", "boutique", "heritage", "noir", "cinema", "neon", "drop", "y2k", "zine", "orbit", "puff", "prism", "arcade", "museum", "popup", "iso", "deck", "liquid", "festival", "maison", "concrete"] as const;
export type DesignKey = (typeof DESIGN_KEYS)[number];

export const HEADER_STYLES = ["classic", "inline", "bold", "centered", "heritage", "overlay", "floating", "glass", "utility", "window", "tape", "slab", "pillow", "frost", "cabinet", "letterhead", "fold", "keycaps", "segmented", "metal", "wristband", "maison", "bar"] as const;
export const HERO_STYLES = ["split", "full", "type", "framed", "arch", "cinema", "film", "glow", "drop", "desktop", "collage", "orbit", "inflated", "podium", "arcade", "room", "paper", "isometric", "deck", "liquid", "poster", "campaign", "billboard"] as const;
export const CARD_STYLES = ["classic", "minimal", "sticker", "soft", "framed", "overlay", "gallery", "glow", "spec", "window", "polaroid", "depth", "clay", "holo", "cartridge", "artwork", "folded", "block", "trading", "metal", "pass", "runway", "plate"] as const;
export const CORNER_STYLES = ["sharp", "soft", "round"] as const;
export const BUTTON_STYLES = ["square", "soft", "pill"] as const;
/** How much the store moves: not at all, sections easing in as they scroll into view, or that plus parallax and scroll-driven scenes. */
export const MOTION_STYLES = ["none", "subtle", "cinematic"] as const;
/** How the home page opens, once a visit: straight away, or with the store's name rising on a curtain that lifts (only where the design moves). */
export const INTRO_STYLES = ["none", "name"] as const;
export type HeaderStyle = (typeof HEADER_STYLES)[number];
export type HeroStyle = (typeof HERO_STYLES)[number];
export type CardStyle = (typeof CARD_STYLES)[number];
export type CornerStyle = (typeof CORNER_STYLES)[number];
export type ButtonStyle = (typeof BUTTON_STYLES)[number];
export type MotionStyle = (typeof MOTION_STYLES)[number];
export type IntroStyle = (typeof INTRO_STYLES)[number];
export type DepartmentStyle = "tiles" | "list" | "chips" | "circles" | "arches" | "mosaic" | "panels" | "lineup" | "tags" | "folders" | "stamps" | "cubes" | "blobs" | "panes" | "levels" | "rooms" | "popups" | "towers" | "hand" | "droplets" | "stages" | "spreads" | "billboards";
export type TitleStyle = "editorial" | "minimal" | "bold" | "soft" | "ornament" | "giant" | "statement" | "glow" | "mono" | "chrome" | "scribble" | "extrude" | "puffy" | "holo" | "pixel" | "exhibit" | "cutout" | "keys" | "badge" | "liquid" | "bunting" | "hairline" | "index";
export type FooterStyle = "columns" | "minimal" | "bold" | "soft" | "heritage" | "wordmark" | "grand" | "neon" | "receipt" | "taskbar" | "collage" | "horizon" | "cloud" | "grid" | "gameover" | "ticket" | "envelope" | "keyboard" | "stack" | "drip" | "confetti" | "colophon" | "outline";
export type AnnouncementStyle = "band" | "slim" | "marquee";
export type GalleryStyle = "thumbs" | "stack" | "grid";

/** Homepage sections, in the order a design shows them unless the store reorders them. */
export const SECTION_KEYS = [
  "hero", "stories", "trust", "departments", "new", "promos", "best", "seasonal", "collections", "brands", "campaign", "spotlight", "statement", "showcase", "rack", "aisle",
  "marquee", "numbers", "lookbook", "index", "bento", "moodboard", "doors", "reel", "drop", "vibes", "scrapbook", "coverflow", "flip", "showroom", "leaderboard", "exhibition", "spread", "blocks", "swipe", "pool", "lineup", "edit", "archive", "story", "recommended", "newsletter",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export const SECTION_LABELS: Record<SectionKey, string> = {
  hero: "Main banner",
  stories: "Stories: round pictures that open full screen, as on Instagram (what's new, your featured collections, the sale)",
  trust: "Delivery, returns and payment promises",
  departments: "Departments",
  new: "New arrivals",
  promos: "Promotion tiles",
  best: "Best sellers (or your featured edit)",
  seasonal: "Seasonal collection",
  collections: "Featured collections",
  brands: "Featured brands",
  campaign: "Second banner",
  spotlight: "Spotlight: your collections, one by one as you scroll",
  statement: "Statement: big words with a photo (the second banner, or your tagline)",
  showcase: "Showcase: your featured pieces one at a time, each lit in its own colour",
  rack: "The rail: your pieces on hangers (on a shelf, for goods that don't hang), each brought forward with a tap",
  aisle: "The aisle: walk past your products as you scroll, as down a shop's aisle",
  marquee: "Moving band: your promises in big type, crossing the page",
  numbers: "Numbers: your store in figures, counting up (your own below, or the store's)",
  lookbook: "Lookbook: five of your pieces laid out like a magazine spread, numbered looks",
  index: "Index: your newest pieces as a numbered list in big type, a picture beside the one pointed at",
  bento: "Bento: a bold grid of a big piece with a price sticker, a figure, a department, a collection and a promise",
  moodboard: "Moodboard: your collections and pieces as photographs pinned to a board",
  doors: "Doorways: your collections behind arched, carved doors that open as shoppers reach them",
  reel: "Reel: your newest pieces in big numbered frames that slide sideways as shoppers scroll",
  drop: "The drop: your newest pieces as a numbered drop, with when it landed and what's running low",
  vibes: "Shop by vibe: your featured collections as tabs in a retro window, their pieces inside",
  scrapbook: "Scrapbook: your newest pieces cut out and taped onto a page, with a typed price list",
  coverflow: "Coverflow: your newest pieces in a 3D carousel, the one in front facing the shopper",
  flip: "Flip cards: your pieces on cards that turn over to show their other side",
  showroom: "Showroom: your featured pieces standing on podiums above a glowing floor",
  leaderboard: "High scores: your best sellers ranked like an arcade's high-score table",
  exhibition: "Exhibition: your featured pieces framed on a gallery wall under spotlights",
  spread: "Pop-up spread: your pieces standing up off an open book as it comes into view",
  blocks: "Blocks: your newest pieces standing on isometric blocks of different heights",
  swipe: "Swipe the stack: your pieces as a stack of cards to swipe through",
  pool: "The pool: your pieces standing in a liquid chrome pool, reflected",
  lineup: "The lineup: your featured collections billed like the headliners on a festival poster",
  edit: "The edit: your newest pieces laid out like a fashion magazine's spread",
  archive: "The archive: every piece on one wall of photos, named as you point at it",
  story: "Your story (from Policies › About)",
  recommended: "Recommended for each shopper",
  newsletter: "Newsletter sign-up",
};

export interface Design {
  key: DesignKey;
  name: string;
  /** One line for the admin's gallery. */
  summary: string;
  header: HeaderStyle;
  hero: HeroStyle;
  card: CardStyle;
  corners: CornerStyle;
  buttons: ButtonStyle;
  departments: DepartmentStyle;
  title: TitleStyle;
  footer: FooterStyle;
  announcement: AnnouncementStyle;
  /** Product photos on wide screens: thumbnails beside one big image, all stacked, or a grid. */
  gallery: GalleryStyle;
  /** Shop filters beside the products on wide screens, or behind a button on every screen. */
  filters: "sidebar" | "drawer";
  /** Headings in capitals or as written, and how far apart their letters sit. */
  headingCase: "none" | "uppercase";
  headingTracking: string;
  /** Overrides the heading font's own weight, within what the font has. */
  headingWeight?: number;
  motion: MotionStyle;
  intro: IntroStyle;
  sections: SectionKey[];
  /** Palettes (lib/theme.ts) and fonts that suit the design; the first of each is its default. */
  palettes: string[];
  headings: HeadingFont[];
  bodies: BodyFont[];
  italic: boolean;
}

export const DESIGNS: Record<DesignKey, Design> = {
  atelier: {
    key: "atelier",
    name: "Atelier",
    summary: "Editorial and calm: a centred name, a large menu with pictures, a lookbook laid out like a magazine spread and serif headlines.",
    header: "classic",
    hero: "split",
    card: "classic",
    corners: "sharp",
    buttons: "square",
    departments: "tiles",
    title: "editorial",
    footer: "columns",
    announcement: "band",
    gallery: "thumbs",
    filters: "sidebar",
    headingCase: "none",
    headingTracking: "normal",
    motion: "subtle",
    intro: "none",
    sections: ["hero", "departments", "new", "lookbook", "promos", "best", "seasonal", "collections", "brands", "campaign", "recommended"],
    palettes: ["wine", "indigo", "emerald", "rose", "ivory", "noir"],
    headings: ["cormorant", "playfair", "bodoni", "dm-serif", "fraunces"],
    bodies: ["jost", "manrope", "inter", "dm-sans"],
    italic: true,
  },
  nordic: {
    key: "nordic",
    name: "Nordic",
    summary: "Minimal and airy: a slim header that tucks away as you scroll, full-width photographs, an index of pieces in big type and lots of white space.",
    header: "inline",
    hero: "full",
    card: "minimal",
    corners: "sharp",
    buttons: "square",
    departments: "list",
    title: "minimal",
    footer: "minimal",
    announcement: "slim",
    gallery: "stack",
    filters: "drawer",
    headingCase: "none",
    headingTracking: "-0.01em",
    headingWeight: 500,
    motion: "subtle",
    intro: "none",
    sections: ["hero", "index", "seasonal", "departments", "best", "numbers", "collections", "campaign", "recommended"],
    palettes: ["snow", "oat", "fog", "sage", "clay"],
    headings: ["space-grotesk", "outfit", "tenor", "josefin", "italiana"],
    bodies: ["inter", "manrope", "work-sans", "karla", "figtree"],
    italic: false,
  },
  bazaar: {
    key: "bazaar",
    name: "Bazaar",
    summary: "Bold and playful: a scrolling announcement, category chips, a bento grid with price stickers, chunky capitals and outlined cards.",
    header: "bold",
    hero: "type",
    card: "sticker",
    corners: "round",
    buttons: "pill",
    departments: "chips",
    title: "bold",
    footer: "bold",
    announcement: "marquee",
    gallery: "grid",
    filters: "sidebar",
    headingCase: "uppercase",
    headingTracking: "-0.01em",
    headingWeight: 800,
    motion: "subtle",
    intro: "none",
    sections: ["hero", "departments", "trust", "bento", "best", "marquee", "promos", "new", "collections", "brands", "recommended"],
    palettes: ["tangerine", "bubblegum", "cobalt", "cherry", "acid"],
    headings: ["unbounded", "bricolage", "archivo", "syne"],
    bodies: ["dm-sans", "figtree", "work-sans", "karla", "outfit"],
    italic: false,
  },
  boutique: {
    key: "boutique",
    name: "Boutique",
    summary: "Soft and friendly: rounded shapes, round category bubbles like stories, a moodboard of pinned photographs, pastel colours and gentle italics.",
    header: "centered",
    hero: "framed",
    card: "soft",
    corners: "round",
    buttons: "pill",
    departments: "circles",
    title: "soft",
    footer: "soft",
    announcement: "band",
    gallery: "thumbs",
    filters: "sidebar",
    headingCase: "none",
    headingTracking: "normal",
    motion: "subtle",
    intro: "none",
    sections: ["hero", "departments", "new", "moodboard", "promos", "best", "campaign", "trust", "recommended"],
    palettes: ["blush", "lavender", "mint", "butter", "sky"],
    headings: ["fraunces", "dm-serif", "playfair", "josefin"],
    bodies: ["nunito", "dm-sans", "figtree", "karla"],
    italic: true,
  },
  heritage: {
    key: "heritage",
    name: "Heritage",
    summary: "Rich and traditional: arched frames, carved doors that open onto your collections, ornaments, jewel tones and classical capitals, made for festive and handloom wear.",
    header: "heritage",
    hero: "arch",
    card: "framed",
    corners: "soft",
    buttons: "soft",
    departments: "arches",
    title: "ornament",
    footer: "heritage",
    announcement: "band",
    gallery: "thumbs",
    filters: "sidebar",
    headingCase: "uppercase",
    headingTracking: "0.06em",
    motion: "subtle",
    intro: "none",
    sections: ["hero", "trust", "departments", "best", "doors", "story", "promos", "brands", "seasonal"],
    palettes: ["maharani", "peacock", "marigold", "temple", "royal"],
    headings: ["cinzel", "marcellus", "cormorant", "playfair"],
    bodies: ["lora", "jost", "manrope", "karla"],
    italic: false,
  },
  noir: {
    key: "noir",
    name: "Noir",
    summary: "Dark and dramatic: a see-through header over full-screen photographs, a reel of pieces sliding past as you scroll, light words on black and wide capitals.",
    header: "overlay",
    hero: "cinema",
    card: "overlay",
    corners: "sharp",
    buttons: "square",
    departments: "mosaic",
    title: "giant",
    footer: "wordmark",
    announcement: "slim",
    gallery: "stack",
    filters: "drawer",
    headingCase: "uppercase",
    headingTracking: "0.05em",
    headingWeight: 400,
    motion: "cinematic",
    intro: "name",
    sections: ["hero", "reel", "departments", "seasonal", "campaign", "collections", "best", "recommended"],
    palettes: ["onyx", "midnight", "bordeaux", "graphite"],
    headings: ["italiana", "bodoni", "syne", "tenor", "cinzel"],
    bodies: ["inter", "manrope", "work-sans", "figtree"],
    italic: false,
  },
  cinema: {
    key: "cinema",
    name: "Cinema",
    summary: "Cinematic and calm: a floating header, a full-screen film or photo, sections that drift in as you scroll, a pinned story and big serif lines.",
    header: "floating",
    hero: "film",
    card: "gallery",
    corners: "soft",
    buttons: "pill",
    departments: "panels",
    title: "statement",
    footer: "grand",
    announcement: "slim",
    gallery: "stack",
    filters: "drawer",
    headingCase: "none",
    headingTracking: "-0.01em",
    motion: "cinematic",
    intro: "name",
    sections: ["hero", "statement", "spotlight", "new", "aisle", "departments", "best", "story", "numbers", "recommended"],
    palettes: ["linen", "stone", "sandstone", "mist"],
    headings: ["bodoni", "cormorant", "italiana", "fraunces"],
    bodies: ["inter", "manrope", "figtree", "work-sans"],
    italic: true,
  },
  neon: {
    key: "neon",
    name: "Neon",
    summary: "Electric and bold: a glass header, a showcase of products each lit in its own colour, giant words behind them and colours that change as you scroll.",
    header: "glass",
    hero: "glow",
    card: "glow",
    corners: "round",
    buttons: "pill",
    departments: "lineup",
    title: "glow",
    footer: "neon",
    announcement: "marquee",
    gallery: "grid",
    filters: "drawer",
    headingCase: "uppercase",
    headingTracking: "-0.01em",
    headingWeight: 800,
    motion: "cinematic",
    intro: "name",
    sections: ["hero", "stories", "showcase", "marquee", "departments", "rack", "spotlight", "statement", "new", "numbers", "brands", "recommended"],
    palettes: ["ultraviolet", "cyber", "magma", "toxic"],
    headings: ["archivo", "unbounded", "syne", "bricolage"],
    bodies: ["inter", "dm-sans", "figtree", "outfit"],
    italic: false,
  },
  drop: {
    key: "drop",
    name: "Drop",
    summary: "Streetwear drop culture: a monospace utility bar, giant condensed capitals, ruled spec-sheet cards, departments on hang tags, the latest drop numbered and a receipt for a footer.",
    header: "utility",
    hero: "drop",
    card: "spec",
    corners: "sharp",
    buttons: "square",
    departments: "tags",
    title: "mono",
    footer: "receipt",
    announcement: "marquee",
    gallery: "grid",
    filters: "sidebar",
    headingCase: "uppercase",
    headingTracking: "0",
    headingWeight: 400,
    motion: "subtle",
    intro: "none",
    sections: ["hero", "stories", "drop", "departments", "marquee", "best", "collections", "numbers", "new", "recommended"],
    palettes: ["concrete", "volt", "utility", "blueprint"],
    headings: ["anton", "archivo", "space-grotesk", "bricolage"],
    bodies: ["space-mono", "inter", "work-sans"],
    italic: false,
  },
  y2k: {
    key: "y2k",
    name: "Y2K",
    summary: "Glossy and nostalgic: retro computer windows, chrome headlines, pixel labels, departments in desktop folders, a shop-by-vibe window and a taskbar footer.",
    header: "window",
    hero: "desktop",
    card: "window",
    corners: "round",
    buttons: "pill",
    departments: "folders",
    title: "chrome",
    footer: "taskbar",
    announcement: "band",
    gallery: "thumbs",
    filters: "drawer",
    headingCase: "none",
    headingTracking: "-0.01em",
    motion: "subtle",
    intro: "none",
    sections: ["hero", "stories", "departments", "vibes", "new", "promos", "best", "trust", "collections", "recommended"],
    palettes: ["chrome", "aqua", "cyberpink", "starlight"],
    headings: ["bagel", "unbounded", "syne", "outfit"],
    bodies: ["figtree", "dm-sans", "nunito", "outfit"],
    italic: false,
  },
  zine: {
    key: "zine",
    name: "Zine",
    summary: "Cut and paste: a scrapbook of taped polaroids, ransom-note headlines, handwritten notes, departments as postage stamps and a typed price list.",
    header: "tape",
    hero: "collage",
    card: "polaroid",
    corners: "sharp",
    buttons: "soft",
    departments: "stamps",
    title: "scribble",
    footer: "collage",
    announcement: "slim",
    gallery: "stack",
    filters: "drawer",
    headingCase: "none",
    headingTracking: "-0.01em",
    motion: "subtle",
    intro: "none",
    sections: ["hero", "stories", "departments", "scrapbook", "promos", "new", "campaign", "best", "brands", "recommended"],
    palettes: ["kraft", "riso", "newsprint", "highlighter"],
    headings: ["instrument", "dm-serif", "fraunces", "bricolage"],
    bodies: ["work-sans", "karla", "dm-sans", "space-mono"],
    italic: true,
  },
  orbit: {
    key: "orbit",
    name: "Orbit",
    summary: "Built in depth: a raised header, a ring of photos turning around the headline, cards that tilt toward the pointer, departments on 3D cubes, a coverflow of new pieces and a planet's horizon for a footer.",
    header: "slab",
    hero: "orbit",
    card: "depth",
    corners: "round",
    buttons: "pill",
    departments: "cubes",
    title: "extrude",
    footer: "horizon",
    announcement: "band",
    gallery: "thumbs",
    filters: "drawer",
    headingCase: "none",
    headingTracking: "-0.02em",
    motion: "subtle",
    intro: "none",
    sections: ["hero", "coverflow", "departments", "best", "promos", "new", "collections", "numbers", "recommended"],
    palettes: ["lunar", "nebula", "solar", "glacier"],
    headings: ["krona", "space-grotesk", "unbounded", "syne"],
    bodies: ["inter", "manrope", "dm-sans"],
    italic: false,
  },
  puff: {
    key: "puff",
    name: "Puff",
    summary: "Soft, squishy 3D: an inflated header, puffy headlines, a photo in a wobbling blob among floating shapes, clay cards that press in, departments as blobs, cards that flip over and a cloud for a footer.",
    header: "pillow",
    hero: "inflated",
    card: "clay",
    corners: "round",
    buttons: "pill",
    departments: "blobs",
    title: "puffy",
    footer: "cloud",
    announcement: "slim",
    gallery: "grid",
    filters: "drawer",
    headingCase: "none",
    headingTracking: "-0.01em",
    motion: "subtle",
    intro: "none",
    sections: ["hero", "departments", "flip", "new", "promos", "best", "trust", "collections", "recommended"],
    palettes: ["candy", "mint-cream", "grape", "lilac"],
    headings: ["fredoka", "bagel", "unbounded", "outfit"],
    bodies: ["nunito", "figtree", "dm-sans"],
    italic: false,
  },
  prism: {
    key: "prism",
    name: "Prism",
    summary: "Glass and light in 3D: a frosted header with a shimmering edge, the banner's piece on a podium above a glowing grid floor, holographic cards that catch the light, departments on glass panes, a showroom of podiums and a grid horizon for a footer.",
    header: "frost",
    hero: "podium",
    card: "holo",
    corners: "soft",
    buttons: "soft",
    departments: "panes",
    title: "holo",
    footer: "grid",
    announcement: "marquee",
    gallery: "thumbs",
    filters: "sidebar",
    headingCase: "none",
    headingTracking: "-0.02em",
    motion: "subtle",
    intro: "none",
    sections: ["hero", "showroom", "departments", "new", "best", "marquee", "collections", "brands", "recommended"],
    palettes: ["pearl", "aurora", "obsidian", "lagoon"],
    headings: ["sora", "syne", "space-grotesk", "unbounded"],
    bodies: ["sora", "inter", "manrope"],
    italic: false,
  },
  arcade: {
    key: "arcade",
    name: "Arcade",
    summary: "Insert coin: a neon cabinet of a header, a synthwave sun over a moving 3D grid, products as game cartridges, departments as levels, a high-score table of best sellers and a game-over footer.",
    header: "cabinet",
    hero: "arcade",
    card: "cartridge",
    corners: "soft",
    buttons: "square",
    departments: "levels",
    title: "pixel",
    footer: "gameover",
    announcement: "marquee",
    gallery: "thumbs",
    filters: "drawer",
    headingCase: "uppercase",
    headingTracking: "0.01em",
    motion: "subtle",
    intro: "none",
    sections: ["hero", "leaderboard", "departments", "new", "promos", "best", "marquee", "collections", "recommended"],
    palettes: ["synthwave", "gameboy", "arcade-red", "pac"],
    headings: ["bungee", "unbounded", "space-grotesk", "anton"],
    bodies: ["space-mono", "inter", "dm-sans"],
    italic: false,
  },
  museum: {
    key: "museum",
    name: "Gallery",
    summary: "An art gallery in 3D: a letterhead of a header, the banner's piece framed on the far wall of a gallery room under a spotlight, products as framed works with placards, departments as rooms, an exhibition wall and a ticket for a footer.",
    header: "letterhead",
    hero: "room",
    card: "artwork",
    corners: "sharp",
    buttons: "square",
    departments: "rooms",
    title: "exhibit",
    footer: "ticket",
    announcement: "slim",
    gallery: "stack",
    filters: "sidebar",
    headingCase: "none",
    headingTracking: "0",
    motion: "subtle",
    intro: "none",
    sections: ["hero", "exhibition", "departments", "new", "seasonal", "best", "collections", "brands", "recommended"],
    palettes: ["white-cube", "salon", "terracotta", "night-museum"],
    headings: ["italiana", "cormorant", "bodoni", "marcellus"],
    bodies: ["manrope", "lora", "karla"],
    italic: false,
  },
  popup: {
    key: "popup",
    name: "Pop-up",
    summary: "A pop-up book: a folded paper header, layered paper cut-outs with the photo folding up out of them, cards with a folded corner, departments that stand up off the page, a spread of pieces that pop up as it opens and an envelope for a footer.",
    header: "fold",
    hero: "paper",
    card: "folded",
    corners: "soft",
    buttons: "soft",
    departments: "popups",
    title: "cutout",
    footer: "envelope",
    announcement: "band",
    gallery: "grid",
    filters: "drawer",
    headingCase: "none",
    headingTracking: "-0.01em",
    motion: "subtle",
    intro: "none",
    sections: ["hero", "departments", "spread", "new", "promos", "best", "trust", "collections", "recommended"],
    palettes: ["papercut", "pastel-paper", "construction", "origami"],
    headings: ["fraunces", "bricolage", "dm-serif", "fredoka"],
    bodies: ["karla", "work-sans", "nunito"],
    italic: false,
  },
  iso: {
    key: "iso",
    name: "Iso",
    summary: "Isometric 3D: menu links on keyboard keys, the banner's piece standing on a stack of isometric blocks, cards as thick 3D tiles, departments as towers, the newest pieces on blocks of different heights and a keyboard for a footer.",
    header: "keycaps",
    hero: "isometric",
    card: "block",
    corners: "soft",
    buttons: "soft",
    departments: "towers",
    title: "keys",
    footer: "keyboard",
    announcement: "slim",
    gallery: "thumbs",
    filters: "sidebar",
    headingCase: "none",
    headingTracking: "-0.02em",
    motion: "subtle",
    intro: "none",
    sections: ["hero", "blocks", "departments", "best", "new", "promos", "numbers", "collections", "recommended"],
    palettes: ["keyboard", "mint-iso", "sunset-iso", "midnight-iso"],
    headings: ["space-grotesk", "archivo", "sora", "syne"],
    bodies: ["inter", "dm-sans", "space-mono"],
    italic: false,
  },
  deck: {
    key: "deck",
    name: "Deck",
    summary: "A deck of cards: a segmented menu, the banner as a fanned hand of cards, products as collectible trading cards, departments fanned like a hand, a stack to swipe through and a pile of cards for a footer.",
    header: "segmented",
    hero: "deck",
    card: "trading",
    corners: "round",
    buttons: "pill",
    departments: "hand",
    title: "badge",
    footer: "stack",
    announcement: "band",
    gallery: "thumbs",
    filters: "drawer",
    headingCase: "none",
    headingTracking: "-0.02em",
    motion: "subtle",
    intro: "none",
    sections: ["hero", "swipe", "departments", "new", "promos", "best", "trust", "collections", "recommended"],
    palettes: ["royal-deck", "ace", "felt", "lime"],
    headings: ["unbounded", "outfit", "bricolage", "fredoka"],
    bodies: ["dm-sans", "figtree", "outfit"],
    italic: false,
  },
  liquid: {
    key: "liquid",
    name: "Liquid",
    summary: "Liquid chrome: a polished metal header, the banner's piece in a chrome ring among molten blobs, cards with metal bevels, departments in liquid droplets, pieces standing in a reflecting pool and a dripping footer.",
    header: "metal",
    hero: "liquid",
    card: "metal",
    corners: "round",
    buttons: "pill",
    departments: "droplets",
    title: "liquid",
    footer: "drip",
    announcement: "slim",
    gallery: "stack",
    filters: "drawer",
    headingCase: "none",
    headingTracking: "-0.02em",
    motion: "subtle",
    intro: "none",
    sections: ["hero", "departments", "pool", "new", "best", "promos", "marquee", "collections", "recommended"],
    palettes: ["mercury", "liquid-gold", "aqua-chrome", "rose-chrome"],
    headings: ["syne", "unbounded", "krona", "sora"],
    bodies: ["manrope", "inter", "sora"],
    italic: false,
  },
  festival: {
    key: "festival",
    name: "Festival",
    summary: "A Gen Z festival: a wristband header, a lineup poster under a striped sunset, product cards as festival passes, departments on stages, bunting over the headings, the collections billed like headliners and a confetti footer.",
    header: "wristband",
    hero: "poster",
    card: "pass",
    corners: "round",
    buttons: "pill",
    departments: "stages",
    title: "bunting",
    footer: "confetti",
    announcement: "marquee",
    gallery: "grid",
    filters: "drawer",
    headingCase: "uppercase",
    headingTracking: "0.01em",
    motion: "subtle",
    intro: "none",
    sections: ["hero", "stories", "marquee", "lineup", "new", "departments", "best", "promos", "recommended"],
    palettes: ["fest-night", "holi", "laser", "sunburn"],
    headings: ["bungee", "anton", "bagel", "unbounded"],
    bodies: ["outfit", "dm-sans", "figtree", "nunito"],
    italic: false,
  },
  maison: {
    key: "maison",
    name: "Maison",
    summary: "Premium fashion, made modern: the name set like a fashion house's over a hairline, a full-bleed campaign with a quiet caption, tall runway cards that turn to a second photo, departments as editorial spreads, numbered hairline headings, the newest pieces laid out like a magazine and a colophon under a giant wordmark.",
    header: "maison",
    hero: "campaign",
    card: "runway",
    corners: "sharp",
    buttons: "square",
    departments: "spreads",
    title: "hairline",
    footer: "colophon",
    announcement: "slim",
    gallery: "stack",
    filters: "drawer",
    headingCase: "none",
    headingTracking: "-0.01em",
    headingWeight: 400,
    motion: "subtle",
    intro: "none",
    sections: ["hero", "new", "edit", "departments", "best", "collections", "brands", "recommended"],
    palettes: ["maison-ivory", "maison-noir", "maison-bone", "maison-sage"],
    headings: ["instrument", "bodoni", "italiana", "tenor"],
    bodies: ["inter", "manrope", "jost", "karla"],
    italic: false,
  },
  concrete: {
    key: "concrete",
    name: "Concrete",
    summary: "Premium streetwear: a black bar in heavy condensed capitals, a billboard of giant words over the photo, product plates on concrete grey, departments as full-width billboards, indexed headings, the archive wall of every piece and a black footer with the name in outline.",
    header: "bar",
    hero: "billboard",
    card: "plate",
    corners: "sharp",
    buttons: "square",
    departments: "billboards",
    title: "index",
    footer: "outline",
    announcement: "marquee",
    gallery: "grid",
    filters: "drawer",
    headingCase: "uppercase",
    headingTracking: "0.01em",
    motion: "subtle",
    intro: "none",
    sections: ["hero", "stories", "new", "departments", "archive", "best", "collections", "recommended"],
    palettes: ["concrete-mono", "concrete-night", "concrete-signal", "concrete-olive"],
    headings: ["anton", "archivo", "krona", "unbounded"],
    bodies: ["inter", "manrope", "karla", "figtree"],
    italic: false,
  },
};

export const DESIGN_LIST: Design[] = DESIGN_KEYS.map((k) => DESIGNS[k]);
export const isDesignKey = (k: unknown): k is DesignKey => typeof k === "string" && (DESIGN_KEYS as readonly string[]).includes(k);

/** Parts of another design a store mixes into its own. */
export interface DesignOptions {
  header?: HeaderStyle;
  hero?: HeroStyle;
  card?: CardStyle;
  corners?: CornerStyle;
  buttons?: ButtonStyle;
  motion?: MotionStyle;
  intro?: IntroStyle;
}

export const OPTION_CHOICES = {
  header: HEADER_STYLES,
  hero: HERO_STYLES,
  card: CARD_STYLES,
  corners: CORNER_STYLES,
  buttons: BUTTON_STYLES,
  motion: MOTION_STYLES,
  intro: INTRO_STYLES,
} as const;

export const OPTION_LABELS: { [K in keyof DesignOptions]-?: { label: string; names: Record<NonNullable<DesignOptions[K]>, string> } } = {
  header: {
    label: "Header",
    names: {
      classic: "Centred name, large menu", inline: "Slim, name on the left", bold: "Search bar and category chips", centered: "Centred name, round menu",
      heritage: "Ornamented, with a contact bar", overlay: "See-through, menu button", floating: "Floating capsule", glass: "Dark glass with a shop button",
      utility: "Monospace utility bar", window: "Retro window with a menu bar", tape: "Name on masking tape, handwritten links",
      slab: "Raised slab with lifting links", pillow: "Puffy inflated bar", frost: "Frosted glass with a shimmering edge",
      cabinet: "Neon arcade cabinet", letterhead: "Gallery letterhead between two rules", fold: "Folded paper with lifting tabs",
      keycaps: "Links on keyboard keys", segmented: "Segmented menu with a sliding pill", metal: "Polished metal bar",
      wristband: "Festival wristband with stage links", maison: "Hairline, the name set like a fashion house's", bar: "Black bar in heavy capitals",
    },
  },
  hero: {
    label: "Main banner",
    names: {
      split: "Photo beside the words", full: "Full-width photo", type: "Big words and a photo collage", framed: "Rounded photo with a card",
      arch: "Arched photo", cinema: "Full-screen photo", film: "Full-screen film, centred title", glow: "Glowing product, giant words",
      drop: "Giant capitals and a spec-sheet photo", desktop: "Chrome words and a photo in a retro window", collage: "Taped polaroids and a ransom-note title",
      orbit: "A ring of photos turning around the words", inflated: "Puffy 3D words and a photo in a squishy blob", podium: "The piece on a podium above a glowing floor",
      arcade: "A synthwave sun over a moving neon grid", room: "The piece framed in a 3D gallery room", paper: "Layered paper with the photo folding up",
      isometric: "The piece on a stack of isometric blocks", deck: "A fanned hand of cards", liquid: "A chrome ring among molten blobs",
      poster: "A lineup poster under a festival sunset", campaign: "A full-bleed campaign with a quiet caption", billboard: "A billboard: giant capitals over the photo",
    },
  },
  card: {
    label: "Product cards",
    names: {
      classic: "Classic", minimal: "Minimal", sticker: "Outlined, with stickers", soft: "Soft and rounded", framed: "Framed", overlay: "Words on the photo", gallery: "Tall gallery prints", glow: "Glowing tiles",
      spec: "Ruled spec sheets", window: "Retro windows", polaroid: "Taped polaroids", depth: "Tilting 3D cards", clay: "Soft clay cards", holo: "Holographic glass",
      cartridge: "Game cartridges", artwork: "Framed works with placards", folded: "Folded corners", block: "Thick 3D tiles", trading: "Trading cards", metal: "Metal bevels", pass: "Festival passes",
      runway: "Runway: tall photos, quiet captions", plate: "Plates on concrete grey",
    },
  },
  corners: { label: "Corners", names: { sharp: "Sharp", soft: "Softened", round: "Round" } },
  buttons: { label: "Buttons", names: { square: "Square", soft: "Softened", pill: "Pill" } },
  motion: { label: "Motion", names: { none: "Still", subtle: "Sections ease in", cinematic: "Cinematic: rising headlines, zooming banner, parallax, smooth scrolling" } },
  intro: { label: "Opening", names: { none: "Straight to the page", name: "Your name on a curtain, once a visit" } },
};

/** Only the known options, with known values (the column is free-form JSON). */
export function parseOptions(raw: unknown): DesignOptions {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: DesignOptions = {};
  for (const k of Object.keys(OPTION_CHOICES) as (keyof DesignOptions)[]) {
    const v = (raw as Record<string, unknown>)[k];
    if (typeof v === "string" && (OPTION_CHOICES[k] as readonly string[]).includes(v)) (out as Record<string, string>)[k] = v;
  }
  return out;
}

/** A design with the store's own mixed-in parts applied. */
export function resolveDesign(key: unknown, options?: unknown): Design {
  const base = DESIGNS[isDesignKey(key) ? key : "atelier"];
  return { ...base, ...parseOptions(options) };
}

/** Corner rounding and button shape as the storefront's radius tokens. */
export function radiusTokens(d: Pick<Design, "corners" | "buttons">): Record<string, string> {
  const r = { sharp: { card: "0px", img: "0px", field: "0px", badge: "0px" }, soft: { card: "8px", img: "6px", field: "6px", badge: "4px" }, round: { card: "20px", img: "16px", field: "12px", badge: "999px" } }[d.corners];
  return {
    "--radius-card": r.card,
    "--radius-img": r.img,
    "--radius-field": r.field,
    "--radius-badge": r.badge,
    "--radius-btn": { square: "0px", soft: "6px", pill: "999px" }[d.buttons],
  };
}

/** The weight a design sets a heading font in: its own preference, within what the font has. */
export function headingWeight(d: Pick<Design, "headingWeight">, f: HeadingFont) {
  const info = HEADING_FONTS[f];
  return Math.min(info.max, Math.max(info.min, d.headingWeight ?? info.weight));
}

// --- A store's whole look ----------------------------------------------------------------

/** Everything Settings › Appearance saves. */
export interface Look {
  design: DesignKey;
  colors: ThemeColors;
  heading_font: HeadingFont;
  body_font: BodyFont;
  heading_italic: boolean;
  options: DesignOptions;
}

/** A design's own look: its first palette and fonts. */
export function designLook(key: DesignKey, palette?: string): Look {
  const d = DESIGNS[key];
  const p = paletteByKey(palette ?? d.palettes[0]) ?? PALETTES[0];
  const heading = d.headings[0];
  return { design: key, colors: { ...p.colors }, heading_font: heading, body_font: d.bodies[0], heading_italic: d.italic && HEADING_FONTS[heading].italic, options: {} };
}

/** Another store's look, as far as telling looks apart goes. */
export interface TakenLook {
  design: string | null;
  brand: string | null;
  background: string | null;
  heading_font: string | null;
}

const lower = (s: string | null | undefined) => (s ?? "").toLowerCase();

/** The items used least often (by `count`), ties broken at random. */
function leastUsed<T>(items: readonly T[], count: (x: T) => number, random: () => number, slack = 0): T {
  const counts = items.map(count);
  const min = Math.min(...counts);
  const pool = items.filter((_, i) => counts[i] <= min + slack);
  return pool[Math.floor(random() * pool.length) % pool.length];
}

/**
 * A look no other store has, as far as possible: of the designs that still have a palette no
 * store uses, the one used by the fewest stores; then such a palette, and a heading font no
 * store with that design has yet. `avoid` (the look on screen) is skipped when there's
 * another choice, so "Shuffle" always shows something new.
 */
export function freshLook(taken: TakenLook[], random: () => number = Math.random, opts: { design?: DesignKey; avoid?: Look } = {}): Look {
  const paletteUse = (pk: string) => {
    const p = paletteByKey(pk)!;
    return taken.filter((t) => lower(t.brand) === lower(p.colors.brand) && lower(t.background) === lower(p.colors.background)).length;
  };
  const avoided = (pk: string) => (opts.avoid && lower(opts.avoid.colors.brand) === lower(paletteByKey(pk)!.colors.brand) ? 0.5 : 0);
  const designUse = (k: DesignKey) =>
    taken.filter((t) => t.design === k).length +
    (opts.avoid?.design === k ? 0.5 : 0) +
    (DESIGNS[k].palettes.some((pk) => paletteUse(pk) === 0) ? 0 : 100);
  const key = opts.design ?? leastUsed(DESIGN_KEYS, designUse, random);
  const d = DESIGNS[key];
  const sameDesign = taken.filter((t) => t.design === key);
  const p = paletteByKey(leastUsed(d.palettes, (pk) => paletteUse(pk) + avoided(pk), random))!;
  const heading = leastUsed(d.headings, (f) => sameDesign.filter((t) => t.heading_font === f).length + (opts.avoid?.heading_font === f ? 0.5 : 0), random);
  const body = d.bodies[Math.floor(random() * d.bodies.length) % d.bodies.length];
  return { design: key, colors: { ...p.colors }, heading_font: heading, body_font: body, heading_italic: d.italic && HEADING_FONTS[heading].italic, options: {} };
}

/** A store's saved look, from its settings (before the design update: Atelier). */
export function lookOfSettings(s: {
  design?: string | null;
  design_options?: unknown;
  heading_font: string;
  body_font: string;
}, colors: ThemeColors, italic: boolean): Look {
  const design = isDesignKey(s.design) ? s.design : "atelier";
  const heading_font = isHeadingFont(s.heading_font) ? s.heading_font : "cormorant";
  const body_font = isBodyFont(s.body_font) ? s.body_font : "jost";
  return { design, colors, heading_font, body_font, heading_italic: italic && HEADING_FONTS[heading_font].italic, options: parseOptions(s.design_options) };
}

/** A short description of a look, like "Bazaar · Pink and navy · Unbounded and DM Sans". */
export function describeLook(l: Look, paletteName?: string) {
  return [DESIGNS[l.design].name, paletteName, `${HEADING_FONTS[l.heading_font].label} and ${BODY_FONTS[l.body_font].label}`].filter(Boolean).join(" · ");
}

/** The homepage's sections in order: the store's own arrangement, or its design's. */
export function homeSections(design: Design, saved: unknown): SectionKey[] {
  if (!Array.isArray(saved) || !saved.length) return design.sections;
  const out: SectionKey[] = [];
  for (const item of saved) {
    const key = typeof item === "string" ? item : item && typeof item === "object" ? (item as { key?: unknown; on?: unknown }).key : null;
    const on = typeof item === "string" ? true : (item as { on?: unknown })?.on !== false;
    if (on && typeof key === "string" && (SECTION_KEYS as readonly string[]).includes(key) && !out.includes(key as SectionKey)) out.push(key as SectionKey);
  }
  return out;
}

/** A store's initials for its icon: "Kesar Studio" → "KS", "Taana" → "T". */
export function monogram(name: string) {
  const words = name.normalize("NFKD").replace(/[^\p{L}\p{N}\s]/gu, "").split(/\s+/).filter(Boolean);
  if (!words.length) return "S";
  return (words.length > 1 ? words[0][0] + words[1][0] : words[0][0]).toUpperCase();
}
