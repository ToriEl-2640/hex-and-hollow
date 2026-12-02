/** Static room data. Order defines unlock order. */
export const HEART_FRAGMENT_REQUIREMENT = 24;

export const ROOMS = [
  {
    id: 'entrance',
    name: 'Entrance Hall',
    puzzle: 'Symbol Matching',
    baseFragments: 4,
    blurb: 'Dusty tiles hide pairs of forgotten sigils.',
    instructions: 'Flip two tiles at a time. Matching sigils stay revealed. Find every pair.',
    story: 'The front doors sigh open. Somewhere above, a clock remembers how to tick.',
  },
  {
    id: 'clock',
    name: 'Clock Room',
    puzzle: 'Chime Sequence',
    baseFragments: 4,
    blurb: 'An enchanted clock has stopped at midnight.',
    instructions: 'Read the clues, then tap clock hours in the order the chimes must ring. Strike the clock to test it.',
    story: 'Time does not return all at once. It returns one chime at a time.',
  },
  {
    id: 'library',
    name: 'Forgotten Library',
    puzzle: 'Rune Memory',
    baseFragments: 4,
    blurb: 'Glowing books whisper a pattern. Can you repeat it?',
    instructions: 'Watch the books glow, then repeat the pattern. Each round is longer. You have 3 retries.',
    story: 'The books were never lost. They were waiting for someone to read them aloud.',
  },
  {
    id: 'potion',
    name: 'Potion Room',
    puzzle: 'Recipe Logic',
    baseFragments: 4,
    blurb: 'A scrambled recipe book. Only the clues remain.',
    instructions: 'Use the clues to choose ingredients and put them in order. Brew to test your recipe.',
    story: 'Alchemy is patience with a pinch of moonlight.',
  },
  {
    id: 'mirror',
    name: 'Mirror Chamber',
    puzzle: 'Light Reflection',
    baseFragments: 4,
    blurb: 'Enchanted mirrors wait to carry light again.',
    instructions: 'Rotate mirrors so the beam reaches the target crystal.',
    story: 'Mirrors only remember what they are shown. Show them light.',
  },
  {
    id: 'garden',
    name: 'Forgotten Garden',
    puzzle: 'Garden Path',
    baseFragments: 4,
    blurb: 'Brambles hide the way to the moonbloom.',
    instructions: 'Guide the caretaker to the moonbloom. Brambles block the way. Use arrows, WASD, swipes or the pad.',
    story: 'Gardens do not die. They wait for a hand to clear the path.',
  },
  {
    id: 'heart',
    name: 'Heart of Hollow House',
    puzzle: 'The Three Seals',
    baseFragments: 6,
    blurb: 'The still heart of the mansion. Everything you learned is needed here.',
    instructions: 'Break three seals: a rune memory, a mirror beam, and a heart elixir.',
    story: 'The heart beats again.',
  },
];

export const ROOM_IDS = ROOMS.map((r) => r.id);
export const roomById = (id) => ROOMS.find((r) => r.id === id) || null;
export const roomIndex = (id) => ROOM_IDS.indexOf(id);
export const nextRoomId = (id) => ROOM_IDS[roomIndex(id) + 1] || null;

export const LORE = [
  { id: 'lore_founder', title: 'The Founder\'s Letter', cost: 3,
    text: 'Dear caretaker: Hollow House runs on remembered wonder. Each room keeps one memory in a puzzle. Solve it, and the memory returns to the walls.' },
  { id: 'lore_hush', title: 'The Great Hush', cost: 3,
    text: 'The night the magic faded, nobody was hurt. The house simply stopped being spoken to. Rooms grow quiet when no one speaks to them.' },
  { id: 'lore_heart', title: 'What the Heart Wants', cost: 3,
    text: 'The Heart is not a machine. It is the sum of every room that loved the people living in it. It only needs to be reminded.' },
];

export const COSMETICS = [
  { id: 'theme_moon', name: 'Moonlight Motes', cost: 0, color: '#9ED9ED' },
  { id: 'theme_gold', name: 'Candle Embers', cost: 4, color: '#D6B66D' },
  { id: 'theme_violet', name: 'Violet Wisps', cost: 4, color: '#B9A1FF' },
];
