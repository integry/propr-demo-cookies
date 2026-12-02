// Cookie logic, free of DOM access.
// Browsers refuse to load ES modules from file:// pages, so this file has no
// import/export: it works as a plain <script> and can be imported by the tests.
globalThis.CookieJar = (() => {
  const INGREDIENTS = [
    { id: 'flour', name: 'Flour', emoji: '🌾' },
    { id: 'butter', name: 'Butter', emoji: '🧈' },
    { id: 'sugar', name: 'Sugar', emoji: '🍚' },
    { id: 'eggs', name: 'Eggs', emoji: '🥚' },
    { id: 'ginger', name: 'Ginger', emoji: '🫚' },
    { id: 'cinnamon', name: 'Cinnamon', emoji: '🪵' },
    { id: 'chocolate', name: 'Chocolate', emoji: '🍫' },
    { id: 'peppermint', name: 'Peppermint', emoji: '🍬' },
    { id: 'oats', name: 'Oats', emoji: '🥣' },
    { id: 'almonds', name: 'Almonds', emoji: '🌰' },
    { id: 'jam', name: 'Jam', emoji: '🍓' },
    { id: 'sprinkles', name: 'Sprinkles', emoji: '✨' },
  ];

  // Order matters: the earlier recipe wins a tie.
  const COOKIES = [
    {
      name: 'Gingerbread People',
      look: 'gingerbread',
      needs: ['flour', 'butter', 'ginger', 'cinnamon'],
      description: 'Spicy little folk with excellent posture. Eat the evidence, feet first.',
    },
    {
      name: 'Candy Cane Crinkles',
      look: 'candy-cane',
      needs: ['flour', 'butter', 'chocolate', 'peppermint'],
      description: 'Fudgy, crackly and minty fresh. Basically a snowball fight for your mouth.',
    },
    {
      name: 'Jammy Linzer Stars',
      look: 'linzer-star',
      needs: ['flour', 'butter', 'almonds', 'jam'],
      description: 'Nutty stars with a jammy window, so you can see the joy inside.',
    },
    {
      name: 'Sprinkle Sugar Cookies',
      look: 'sprinkle',
      needs: ['flour', 'butter', 'sugar', 'eggs', 'sprinkles'],
      description: 'Dressed up for the party. You will be finding sprinkles until Easter.',
    },
    {
      name: 'Snowy Snickerdoodles',
      look: 'snickerdoodle',
      needs: ['flour', 'butter', 'sugar', 'cinnamon'],
      description: 'Pillowy, cinnamon-dusted and just as fun to say as they are to eat.',
    },
    {
      name: 'Fireside Oat Cookies',
      look: 'oat',
      needs: ['butter', 'oats', 'chocolate'],
      description: 'Chewy, chocolatey and best enjoyed in very thick socks.',
    },
    {
      name: 'Peppermint Meringue Kisses',
      look: 'meringue',
      needs: ['sugar', 'eggs', 'peppermint'],
      description: 'Light as a snowflake and gone just as quickly.',
    },
    {
      name: 'Reindeer Shortbread',
      look: 'shortbread',
      needs: ['flour', 'butter', 'sugar'],
      description: 'Three ingredients, zero drama. Leave a few out for the reindeer.',
    },
  ];

  const KITCHEN_SINK = {
    name: 'Kitchen Sink Cookies',
    look: 'kitchen-sink',
    needs: [],
    description: 'No recipe, no rules. Toss it all in a bowl and believe in Christmas magic.',
  };

  // Returns null for an empty pantry. Otherwise picks the cookie whose needs are
  // all met, preferring the one using the most ingredients. Extras are allowed.
  function suggestCookie(picked) {
    const pantry = new Set(picked);
    if (pantry.size === 0) return null;
    let best = KITCHEN_SINK;
    for (const cookie of COOKIES) {
      if (cookie.needs.length > best.needs.length && cookie.needs.every(id => pantry.has(id))) {
        best = cookie;
      }
    }
    return best;
  }

  const HANDFUL = { min: 4, max: 6 };

  function shuffle(items, random) {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // Returns the ids of a random handful of ingredients. Purely random handfuls
  // are nearly always Kitchen Sink Cookies, so start from a random recipe and top
  // it up with extras. Never makes the `avoid` cookie, so each surprise is new.
  function surpriseIngredients(avoid = null, random = Math.random) {
    const [recipe] = shuffle([...COOKIES, KITCHEN_SINK].filter(cookie => cookie !== avoid), random);
    const size = HANDFUL.min + Math.floor(random() * (HANDFUL.max - HANDFUL.min + 1));
    const handful = [...recipe.needs];
    for (const { id } of shuffle(INGREDIENTS, random)) {
      if (handful.length >= size) break;
      if (handful.includes(id)) continue;
      if (avoid && suggestCookie([...handful, id]) === avoid) continue;
      handful.push(id);
    }
    return handful;
  }

  const COOKIES_ON_TRAY = 4;
  const TOPPINGS_PER_COOKIE = 3;

  // Returns a list of ingredients for each cookie on the tray, dealt out so that
  // every picked ingredient appears on at least one cookie.
  function decorateCookies(picked) {
    const pantry = new Set(picked);
    const chosen = INGREDIENTS.filter(({ id }) => pantry.has(id));
    if (chosen.length === 0) return [];
    const perCookie = Math.min(TOPPINGS_PER_COOKIE, chosen.length);
    return Array.from({ length: COOKIES_ON_TRAY }, (_, cookie) =>
      Array.from({ length: perCookie }, (_, i) => chosen[(cookie * perCookie + i) % chosen.length]));
  }

  return { INGREDIENTS, COOKIES, KITCHEN_SINK, suggestCookie, surpriseIngredients, decorateCookies };
})();
