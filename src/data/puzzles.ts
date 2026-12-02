import type { PuzzleDefinition } from '../types/game';

export const PUZZLES: PuzzleDefinition[] = [
  {
    id: 1,
    title: 'Morning Trail',
    words: ['SUN', 'LIGHT', 'HOUSE', 'HOLD', 'BACK', 'PACK'],
    bridges: ['SUNLIGHT', 'LIGHTHOUSE', 'HOUSEHOLD', 'HOLDBACK', 'BACKPACK'],
    clues: [
      'Not heavy, or illumination from a lamp',
      'A dwelling, or to shelter someone',
      'To grasp firmly in your hands',
      'Opposite of front, or to support',
    ],
  },
  {
    id: 2,
    title: 'Cascade Ridge',
    words: ['WATER', 'FALL', 'BACK', 'YARD', 'STICK', 'SHIFT'],
    bridges: ['WATERFALL', 'FALLBACK', 'BACKYARD', 'YARDSTICK', 'STICKSHIFT'],
    clues: [
      'Autumn season, or to drop down',
      'Rear side, or to return to an earlier spot',
      'Three feet of length, or a grassy plot behind a home',
      'A slender piece of wood, or to adhere',
    ],
  },
  {
    id: 3,
    title: 'Civic Square',
    words: ['BOOK', 'MARK', 'DOWN', 'TOWN', 'HALL', 'WAY'],
    bridges: ['BOOKMARK', 'MARKDOWN', 'DOWNTOWN', 'TOWN HALL', 'HALLWAY'],
    clues: [
      'A visible grade, trace, or target',
      'Toward a lower level, or soft feathers',
      'Smaller than a city, larger than a village',
      'A grand meeting room or corridor',
    ],
  },
  {
    id: 4,
    title: 'Night Watch',
    words: ['STAR', 'DUST', 'BOWL', 'GAME', 'PLAN', 'AHEAD'],
    bridges: ['STARDUST', 'DUST BOWL', 'BOWL GAME', 'GAME PLAN', 'PLAN AHEAD'],
    clues: [
      'Fine dry powder that settles on shelves',
      'A deep round dish for soup or cereal',
      'A structured contest or sport',
      'An organized scheme or blueprint',
    ],
  },
  {
    id: 5,
    title: 'Winter Atelier',
    words: ['SNOW', 'SHOE', 'LACE', 'WORK', 'SHOP', 'LIFT'],
    bridges: ['SNOWSHOE', 'SHOELACE', 'LACEWORK', 'WORKSHOP', 'SHOPLIFT'],
    clues: [
      'Footwear worn in pairs',
      'Delicate openwork fabric, or to tie up',
      'Labor, effort, or a craftsperson’s output',
      'A small retail store or studio',
    ],
  },
  {
    id: 6,
    title: 'Timberline',
    words: ['FIRE', 'WOOD', 'LAND', 'MARK', 'DOWN', 'POUR'],
    bridges: ['FIREWOOD', 'WOODLAND', 'LANDMARK', 'MARKDOWN', 'DOWNPOUR'],
    clues: [
      'Sturdy material cut from trees',
      'Solid ground, or to touch down from flight',
      'An identifying sign, stain, or grade',
      'Descending direction, or soft duck feathers',
    ],
  },
  {
    id: 7,
    title: 'Coastline Studio',
    words: ['SAND', 'STONE', 'WALL', 'PAPER', 'CLIP', 'BOARD'],
    bridges: ['SANDSTONE', 'STONEWALL', 'WALLPAPER', 'PAPERCLIP', 'CLIPBOARD'],
    clues: [
      'Hard mineral rock or gem',
      'A vertical barrier enclosing a room',
      'Thin sheets made for writing or printing',
      'To trim neatly, or a fastener',
    ],
  },
  {
    id: 8,
    title: 'Harbor Signal',
    words: ['HEAD', 'BAND', 'STAND', 'STILL', 'LIFE', 'BOAT'],
    bridges: ['HEADBAND', 'BANDSTAND', 'STANDSTILL', 'STILL LIFE', 'LIFEBOAT'],
    clues: [
      'A musical ensemble, or a flat loop',
      'To rise upright, or a vendor’s booth',
      'Motionless and quiet, or a distillery',
      'Living existence, or energy and vitality',
    ],
  },
  {
    id: 9,
    title: 'Evening Walk',
    words: ['HONEY', 'MOON', 'WALK', 'OVER', 'TIME', 'ZONE'],
    bridges: ['HONEYMOON', 'MOONWALK', 'WALKOVER', 'OVERTIME', 'TIME ZONE'],
    clues: [
      'Earth’s glowing natural satellite',
      'To stroll on foot at a steady pace',
      'Above, finished, or across',
      'Measured by clocks and calendars',
    ],
  },
  {
    id: 10,
    title: 'Morning Edition',
    words: ['NEWS', 'STAND', 'POINT', 'BLANK', 'CHECK', 'MATE'],
    bridges: ['NEWSSTAND', 'STANDPOINT', 'POINT BLANK', 'BLANK CHECK', 'CHECKMATE'],
    clues: [
      'To remain upright, or a kiosk',
      'A sharp tip, or a scored unit',
      'Completely empty and unmarked',
      'Verify accuracy, or a bank draft',
    ],
  },
  {
    id: 11,
    title: 'Corner Block',
    words: ['SIDE', 'KICK', 'BACK', 'DOOR', 'BELL', 'BOY'],
    bridges: ['SIDEKICK', 'KICKBACK', 'BACKDOOR', 'DOORBELL', 'BELLBOY'],
    clues: [
      'To strike sharply with a foot',
      'Rear side, or support for the spine',
      'A hinged entryway into a room',
      'A hollow brass instrument that chimes',
    ],
  },
  {
    id: 12,
    title: 'Midnight Express',
    words: ['NIGHT', 'CLUB', 'HOUSE', 'HOLD', 'OVER', 'PASS'],
    bridges: ['NIGHTCLUB', 'CLUBHOUSE', 'HOUSEHOLD', 'HOLDOVER', 'OVERPASS'],
    clues: [
      'A social society, or a heavy wooden bat',
      'A residential building for a family',
      'To grip, contain, or delay',
      'Higher than, or completed',
    ],
  },
  {
    id: 13,
    title: 'Autumn Barn',
    words: ['CORN', 'FIELD', 'WORK', 'BENCH', 'PRESS', 'PLAY'],
    bridges: ['CORNFIELD', 'FIELDWORK', 'WORKBENCH', 'BENCH PRESS', 'PRESS PLAY'],
    clues: [
      'An open meadow or area of study',
      'Effort, employment, or a piece of art',
      'A long seat for two or more people',
      'To push down firmly, or journalists collectively',
    ],
  },
  {
    id: 14,
    title: 'Soundcheck',
    words: ['PLAY', 'BACK', 'STAGE', 'CRAFT', 'BEER', 'GARDEN'],
    bridges: ['PLAYBACK', 'BACKSTAGE', 'STAGECRAFT', 'CRAFT BEER', 'BEER GARDEN'],
    clues: [
      'Behind, or to return to a prior point',
      'A raised platform for actors, or a phase',
      'Artisanal skill, or a small vessel',
      'A brewed beverage poured on tap',
    ],
  },
  {
    id: 15,
    title: 'Botanical Conservatory',
    words: ['GREEN', 'HOUSE', 'PLANT', 'LIFE', 'GUARD', 'RAIL'],
    bridges: ['GREENHOUSE', 'HOUSEPLANT', 'PLANT LIFE', 'LIFEGUARD', 'GUARDRAIL'],
    clues: [
      'A home, or a legislative chamber',
      'A living organism rooted in soil',
      'Vitality, biography, or existence',
      'To watch over and protect',
    ],
  },
  {
    id: 16,
    title: 'Drydock Yard',
    words: ['SAIL', 'BOAT', 'YARD', 'WORK', 'FLOW', 'CHART'],
    bridges: ['SAILBOAT', 'BOATYARD', 'YARDWORK', 'WORKFLOW', 'FLOWCHART'],
    clues: [
      'A watercraft propelled by oars, sails, or engine',
      'Thirty-six inches, or an enclosed lot',
      'Task, labor, or mechanism',
      'To move smoothly like a river',
    ],
  },
  {
    id: 17,
    title: 'Clockmaker',
    words: ['WATCH', 'WORD', 'PLAY', 'TIME', 'CARD', 'BOARD'],
    bridges: ['WATCHWORD', 'WORDPLAY', 'PLAYTIME', 'TIME CARD', 'CARDBOARD'],
    clues: [
      'A single unit of spoken or written language',
      'Recreation, or a theatrical script',
      'Hours, minutes, and seconds passing',
      'Stiff rectangular paper used in decks or greetings',
    ],
  },
  {
    id: 18,
    title: 'Matinee Stage',
    words: ['CROSS', 'WALK', 'AWAY', 'GAME', 'SHOW', 'ROOM'],
    bridges: ['CROSSWALK', 'WALKAWAY', 'AWAY GAME', 'GAME SHOW', 'SHOWROOM'],
    clues: [
      'To travel on foot at a measured pace',
      'At a distance, or not present',
      'A competitive match or pastime',
      'To display, or a public broadcast',
    ],
  },
  {
    id: 19,
    title: 'Open Highway',
    words: ['FREE', 'WHEEL', 'CHAIR', 'LIFT', 'GATE', 'WAY'],
    bridges: ['FREEWHEEL', 'WHEELCHAIR', 'CHAIRLIFT', 'LIFTGATE', 'GATEWAY'],
    clues: [
      'A circular frame that turns on an axle',
      'A seat with a back for one person',
      'To raise upward, or an elevator',
      'A hinged barrier in a fence or wall',
    ],
  },
  {
    id: 20,
    title: 'Letterpress',
    words: ['PRINT', 'SHOP', 'TALK', 'SHOW', 'CASE', 'LOAD'],
    bridges: ['PRINT SHOP', 'SHOPTALK', 'TALK SHOW', 'SHOWCASE', 'CASELOAD'],
    clues: [
      'A retail boutique or workshop',
      'To converse aloud',
      'To exhibit, or an entertainment program',
      'A protective container, or an instance',
    ],
  },
  {
    id: 21,
    title: 'Soda Fountain',
    words: ['BLUE', 'BIRD', 'SONG', 'BOOK', 'CLUB', 'SODA'],
    bridges: ['BLUEBIRD', 'BIRDSONG', 'SONGBOOK', 'BOOK CLUB', 'CLUB SODA'],
    clues: [
      'A feathered creature with wings',
      'A musical piece with melody and lyrics',
      'Bound printed pages, or to reserve',
      'An organized group, or a playing suit',
    ],
  },
  {
    id: 22,
    title: 'Pier Promenade',
    words: ['BLACK', 'BOARD', 'WALK', 'BACK', 'FIRE', 'WALL'],
    bridges: ['BLACKBOARD', 'BOARDWALK', 'WALKBACK', 'BACKFIRE', 'FIREWALL'],
    clues: [
      'A flat plank of timber, or a governing committee',
      'To go on foot',
      'Opposite of front, or in return',
      'Flames and heat, or to dismiss from a job',
    ],
  },
  {
    id: 23,
    title: 'Twilight Signal',
    words: ['AFTER', 'GLOW', 'WORM', 'HOLE', 'PUNCH', 'LINE'],
    bridges: ['AFTERGLOW', 'GLOWWORM', 'WORMHOLE', 'HOLE PUNCH', 'PUNCHLINE'],
    clues: [
      'A soft steady radiance of light',
      'A small wriggling garden creature',
      'A hollow opening or cavity',
      'A sharp strike, or a fruity party drink',
    ],
  },
  {
    id: 24,
    title: 'Hearthstone',
    words: ['TABLE', 'LAND', 'SLIDE', 'SHOW', 'DOWN', 'LOAD'],
    bridges: ['TABLELAND', 'LANDSLIDE', 'SLIDESHOW', 'SHOWDOWN', 'DOWNLOAD'],
    clues: [
      'Dry earth, or to come ashore',
      'To glide smoothly, or a playground chute',
      'To display visibly, or a stage production',
      'Toward the bottom, or soft feathers',
    ],
  },
];

// Anchor epoch chosen so 2026-12-01 aligns cleanly with Puzzle #142
const EPOCH_MS = Date.UTC(2026, 6, 13);

export function getTodayDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getPuzzleNumberForDate(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  const targetMs = Date.UTC(y, m - 1, d);
  const diffDays = Math.floor((targetMs - EPOCH_MS) / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays + 1);
}

export function getDailyPuzzle(dateKey: string): {
  puzzle: PuzzleDefinition;
  puzzleNumber: number;
} {
  const puzzleNumber = getPuzzleNumberForDate(dateKey);
  const index = (puzzleNumber - 1) % PUZZLES.length;
  return {
    puzzle: PUZZLES[index],
    puzzleNumber,
  };
}

export function formatReadableDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
