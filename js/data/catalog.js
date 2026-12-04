/**
 * Storefront product catalog data:
 * Combines the featured Figma High Fidelity items (Pokémon 30th Celebration Figure Collections)
 * with all v1 catalog lists (singles, packs & boxes, accessories, pre-orders, limited offers).
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});

  const MEWTWO_DETAILS = {
    manufacturer: "The Pokémon Company Int'l",
    tagline: "Take on the Night with Mewtwo!",
    description:
      "A Mythical or Legendary Pokémon can be tricky to find and even harder to catch, but they're taking the spotlight in this sensational collection celebrating 30 years of Pokémon! In addition to a foil promo card and an oversize card featuring Mewtwo, you get a colorful sculpted figure of this elusive Pokémon, plus five booster packs from the special 30th Celebration expansion.",
    contents: [
      "1 Foil Promo Card featuring Mewtwo",
      "1 Oversize Foil Card featuring Mewtwo",
      "1 Mewtwo Figure",
      "5 Pokémon TCG: 30th Celebration Booster Packs",
    ],
  };

  const MEW_DETAILS = {
    manufacturer: "The Pokémon Company Int'l",
    tagline: "Celebrate 30 Years of Pokémon with Mew!",
    description:
      "Step into the spotlight with the elusive Mythical Pokémon Mew in this special 30th Celebration Figure Collection! Includes a shimmering foil promo card, an oversize collectible card, a sculpted Mew display figure, and five booster packs from the commemorative 30th Celebration expansion.",
    contents: [
      "1 Foil Promo Card featuring Mew",
      "1 Oversize Foil Card featuring Mew",
      "1 Mew Figure",
      "5 Pokémon TCG: 30th Celebration Booster Packs",
    ],
  };

  const FEATURED_FIGMA_ITEMS = [
    {
      id: "featured-mewtwo-30th",
      game: "pokemon",
      section: "packs",
      type: "Figure Collection",
      name: "Pokémon TCG - 30th Celebration Figure Collection (MEWTWO)",
      price: 7000,
      foil: false,
      color: "purple",
      tag: "30TH CELEBRATION",
      image: "assets/figma/pokemon-mewtwo.png",
      details: MEWTWO_DETAILS,
    },
    {
      id: "featured-mew-30th",
      game: "pokemon",
      section: "packs",
      type: "Figure Collection",
      name: "Pokémon TCG - 30th Celebration Figure Collection (MEW)",
      price: 7000,
      foil: false,
      color: "pink",
      tag: "30TH CELEBRATION",
      image: "assets/figma/pokemon-mew.png",
      details: MEW_DETAILS,
    },
  ];

  const RAW_SINGLES = [
    // Magic: The Gathering
    { game: "mtg", type: "White", rarity: "Mythic Rare", name: "Solitude — Modern Horizons 2", price: 520, foil: false, color: "cream", isCard: true, image: "assets/products/mtg-solitude.jpg" },
    { game: "mtg", type: "Blue", rarity: "Rare", name: "Force of Negation", price: 410, foil: true, color: "blue", isCard: true, image: "assets/products/mtg-force-of-negation.jpg" },
    { game: "mtg", type: "Black", rarity: "Mythic Rare", name: "Sheoldred, the Apocalypse", price: 680, foil: false, color: "purple", isCard: true, image: "assets/products/mtg-sheoldred.jpg" },
    { game: "mtg", type: "Red", rarity: "Common", name: "Lightning Bolt", price: 130, foil: true, color: "red", isCard: true, image: "assets/products/mtg-lightning-bolt.jpg" },
    { game: "mtg", type: "Green", rarity: "Mythic Rare", name: "The One Ring", price: 920, foil: false, color: "green", isCard: true, image: "assets/products/mtg-the-one-ring.jpg" },
    { game: "mtg", type: "Colorless", rarity: "Common", name: "Arcane Signet", price: 90, foil: false, color: "cream", isCard: true, image: "assets/products/mtg-arcane-signet.jpg" },

    // Pokémon
    { game: "pokemon", type: "Grass", rarity: "Double Rare", name: "Teal Mask Ogerpon ex", price: 340, foil: false, color: "green", isCard: true, image: "assets/products/poke-ogerpon-ex.webp" },
    { game: "pokemon", type: "Fire", rarity: "Special Illustration Rare", name: "Charizard ex — Pokémon 151", price: 780, foil: true, color: "red", isCard: true, image: "assets/products/poke-charizard-ex.webp" },
    { game: "pokemon", type: "Water", rarity: "Double Rare", name: "Blastoise ex — Pokémon 151", price: 420, foil: false, color: "blue", isCard: true, image: "assets/products/poke-blastoise-ex.webp" },
    { game: "pokemon", type: "Lightning", rarity: "Special Illustration Rare", name: "Pikachu ex — Surging Sparks", price: 860, foil: true, color: "yellow", isCard: true, image: "assets/products/poke-pikachu-ex.webp" },
    { game: "pokemon", type: "Psychic", rarity: "Double Rare", name: "Gardevoir ex", price: 310, foil: false, color: "pink", isCard: true, image: "assets/products/poke-gardevoir-ex.webp" },
    { game: "pokemon", type: "Fighting", rarity: "Ultra Rare", name: "Lucario VSTAR", price: 280, foil: true, color: "orange", isCard: true, image: "assets/products/poke-lucario-vstar.webp" },
    { game: "pokemon", type: "Darkness", rarity: "Ultra Rare", name: "Darkrai VSTAR", price: 390, foil: false, color: "purple", isCard: true, image: "assets/products/poke-darkrai-vstar.webp" },
    { game: "pokemon", type: "Metal", rarity: "Ultra Rare", name: "Miraidon ex", price: 450, foil: true, color: "cream", isCard: true, image: "assets/products/poke-miraidon-ex.webp" },
    { game: "pokemon", type: "Fairy", rarity: "Rare", name: "Gardevoir — Delta Species", price: 260, foil: false, color: "pink", isCard: true, image: "assets/products/poke-gardevoir-sf.webp" },
    { game: "pokemon", type: "Dragon", rarity: "Ultra Rare", name: "Dragonite V — Evolving Skies", price: 530, foil: true, color: "blue", isCard: true, image: "assets/products/poke-dragonite-v.webp" },
    { game: "pokemon", type: "Colorless", rarity: "Rare", name: "Eevee V — Crown Zenith", price: 190, foil: false, color: "cream", isCard: true, image: "assets/products/poke-eevee-v.webp" },

    // Lorcana
    { game: "lorcana", type: "Amber", rarity: "Super Rare", name: "Stitch — Rock Star", price: 260, foil: false, color: "yellow", isCard: true, image: "assets/products/lorcana-stitch-rock-star.avif" },
    { game: "lorcana", type: "Amethyst", rarity: "Enchanted", name: "Elsa — Spirit of Winter", price: 1240, foil: true, color: "blue", isCard: true, image: "assets/products/lorcana-elsa-spirit.avif" },
    { game: "lorcana", type: "Emerald", rarity: "Legendary", name: "Robin Hood — Champion of Sherwood", price: 340, foil: false, color: "green", isCard: true, image: "assets/products/lorcana-robin-hood.avif" },
    { game: "lorcana", type: "Ruby", rarity: "Rare", name: "Maui — Hero to All", price: 290, foil: true, color: "red", isCard: true, image: "assets/products/lorcana-maui-hero.avif" },
    { game: "lorcana", type: "Sapphire", rarity: "Legendary", name: "Hades — Infernal Schemer", price: 420, foil: false, color: "blue", isCard: true, image: "assets/products/lorcana-hades-infernal.avif" },
    { game: "lorcana", type: "Steel", rarity: "Super Rare", name: "A Whole New World", price: 180, foil: true, color: "cream", isCard: true, image: "assets/products/lorcana-whole-new-world.avif" },

    // Riftbound: League of Legends TCG
    { game: "riftbound", type: "Fury", rarity: "Epic", name: "Jinx, Demolitionist — Origins", price: 490, foil: true, color: "red", isCard: true, image: "assets/products/rift-single-jinx.jpg" },
    { game: "riftbound", type: "Calm", rarity: "Epic", name: "Lux, Illuminated — Origins", price: 540, foil: false, color: "green", isCard: true, image: "assets/products/rift-single-lux.jpg" },
    { game: "riftbound", type: "Mind", rarity: "Rare", name: "Ahri, Alluring — Origins", price: 460, foil: true, color: "purple", isCard: true, image: "assets/products/rift-single-ahri.jpg" },
    { game: "riftbound", type: "Body", rarity: "Uncommon", name: "Volibear, Furious — Origins", price: 280, foil: false, color: "orange", isCard: true, image: "assets/products/rift-single-volibear.jpg" },
    { game: "riftbound", type: "Chaos", rarity: "Rare", name: "Yasuo, Remorseful — Origins", price: 430, foil: true, color: "red", isCard: true, image: "assets/products/rift-single-yasuo.jpg" },
    { game: "riftbound", type: "Order", rarity: "Uncommon", name: "Viktor, Innovator — Origins", price: 370, foil: false, color: "blue", isCard: true, image: "assets/products/rift-single-viktor.jpg" },
  ];

  const RAW_PACKS = [
    // Magic: The Gathering
    { game: "mtg", name: "Modern Horizons 3 Play Booster Display", price: 7600, color: "purple", image: "assets/products/pack-mtg-mh3-box.jpg" },
    { game: "mtg", name: "Duskmourn: House of Horror Play Booster", price: 340, color: "cream", image: "assets/products/pack-mtg-duskmourn.jpg" },
    { game: "mtg", name: "MTG Foundations Collector Booster Pack", price: 1850, color: "red", image: "assets/products/pack-mtg-foundations-cb.jpg" },
    { game: "mtg", name: "Outlaws of Thunder Junction Bundle", price: 2100, color: "orange", image: "assets/products/pack-mtg-otj-bundle.jpg" },
    { game: "mtg", name: "Commander Masters Draft Booster Box", price: 6300, color: "green", image: "assets/products/pack-mtg-cmm-draft.jpg" },

    // Pokémon
    { game: "pokemon", name: "Scarlet & Violet Booster Bundle", price: 1450, color: "yellow", image: "assets/products/pack-poke-sv-bundle.jpg" },
    { game: "pokemon", name: "Paldean Fates Booster Pack", price: 280, color: "red", image: "assets/products/pack-poke-paldean-fates.jpg" },
    { game: "pokemon", name: "Surging Sparks Elite Trainer Box", price: 2650, color: "blue", image: "assets/products/pack-poke-surging-etb.jpg" },
    { game: "pokemon", name: "Twilight Masquerade Booster Box", price: 5800, color: "purple", image: "assets/products/pack-poke-twilight-box.jpg" },
    { game: "pokemon", name: "Pokémon 151 Poster Collection Box", price: 1900, color: "cream", image: "assets/products/pack-poke-151-box.jpg" },

    // Lorcana
    { game: "lorcana", name: "Shimmering Skies Booster Display", price: 6900, color: "blue", image: "assets/products/pack-lorcana-display.jpg" },
    { game: "lorcana", name: "Shimmering Skies Starter Deck", price: 790, color: "pink", image: "assets/products/pack-lorcana-starter.jpg" },
    { game: "lorcana", name: "Azurite Sea Booster Pack", price: 320, color: "green", image: "assets/products/pack-lorcana-azurite-pack.jpg" },
    { game: "lorcana", name: "Into the Inklands Gift Set", price: 2200, color: "orange", image: "assets/products/pack-lorcana-inklands-gift.jpg" },
    { game: "lorcana", name: "Ursula's Return Illumineer's Trove", price: 3150, color: "purple", image: "assets/products/pack-lorcana-ursula-trove.jpg" },

    // Riftbound
    { game: "riftbound", name: "Riftbound Origins Booster Display", price: 5200, color: "green", image: "assets/products/pack-rift-box.jpg" },
    { game: "riftbound", name: "Riftbound Origins Booster Pack", price: 260, color: "orange", image: "assets/products/pack-rift-pack.jpg" },
    { game: "riftbound", name: "Origins Champion Deck — Jinx", price: 1100, color: "red", image: "assets/products/pack-rift-champ-jinx.jpg" },
    { game: "riftbound", name: "Origins Champion Deck — Viktor", price: 1100, color: "blue", image: "assets/products/pack-rift-champ-viktor.jpg" },
    { game: "riftbound", name: "Origins Proving Grounds Box Set", price: 1750, color: "purple", image: "assets/products/pack-rift-bundle.jpg" },
  ];

  const RAW_ACCESSORIES = [
    { type: "Playmats", name: "Riftbound Official Playmat — Ahri", price: 1150, color: "green", image: "assets/products/acc-playmat-1.jpg" },
    { type: "Playmats", name: "Dragon Shield Playmat — Limited Edition", price: 1250, color: "cream", image: "assets/products/acc-playmat-2.jpg" },
    { type: "Outer Sleeves", name: "Dragon Shield Matte · Apple Green (100 ct)", price: 580, color: "green", image: "assets/products/acc-outer-matte.jpg" },
    { type: "Outer Sleeves", name: "Dragon Shield Classic · Clear (100 ct)", price: 520, color: "cream", image: "assets/products/acc-outer-clear.jpg" },
    { type: "Inner Sleeves", name: "KMC Perfect Size Inner Sleeves (100 ct)", price: 240, color: "purple", image: "assets/products/acc-inner-perfect.jpg" },
    { type: "Inner Sleeves", name: "Ultra PRO Pro-Fit Inner Sleeves (100 ct)", price: 260, color: "blue", image: "assets/products/acc-inner-profit.jpg" },
    { type: "Deck Boxes", name: "Ultimate Guard Omnihive 1000+ · Green", price: 2450, color: "green", image: "assets/products/acc-deckbox-green.jpg" },
    { type: "Deck Boxes", name: "Ultimate Guard Boulder 'n' Tray · Black", price: 890, color: "purple", image: "assets/products/acc-deckbox-black.jpg" },
    { type: "Dice", name: "MTG Planechase Planar D6 Die", price: 220, color: "red", image: "assets/products/acc-dice-six.jpg" },
    { type: "Dice", name: "Black Lotus Spindown Counter Die", price: 290, color: "orange", image: "assets/products/acc-dice-spindown.jpg" },
  ];

  const RAW_PREORDERS = [
    {
      id: "preorder-mewtwo-30th",
      game: "pokemon",
      name: "Pokémon TCG - 30th Celebration Figure Collection (MEWTWO)",
      price: 7000,
      color: "purple",
      releaseDate: "Jan 17, 2027",
      image: "assets/figma/pokemon-mewtwo.png",
      details: MEWTWO_DETAILS,
    },
    {
      id: "preorder-mew-30th",
      game: "pokemon",
      name: "Pokémon TCG - 30th Celebration Figure Collection (MEW)",
      price: 7000,
      color: "pink",
      releaseDate: "Jan 17, 2027",
      image: "assets/figma/pokemon-mew.png",
      details: MEW_DETAILS,
    },
    { game: "mtg", name: "MTG Foundations Play Booster Display", price: 6900, color: "purple", releaseDate: "Jan 24, 2027", image: "assets/products/pre-mtg-box.jpg" },
    { game: "mtg", name: "Duskmourn: House of Horror Nightmare Bundle", price: 3200, color: "red", releaseDate: "Feb 7, 2027", image: "assets/products/pre-mtg-bundle.jpg" },
    { game: "pokemon", name: "Prismatic Evolutions Elite Trainer Box", price: 3200, color: "yellow", releaseDate: "Jan 31, 2027", image: "assets/products/pre-poke-etb.jpg" },
    { game: "pokemon", name: "Surging Sparks Booster Display Box", price: 6400, color: "blue", releaseDate: "Feb 14, 2027", image: "assets/products/pre-poke-display.jpg" },
    { game: "lorcana", name: "Disney Lorcana: Azurite Sea Booster Box", price: 6700, color: "pink", releaseDate: "Feb 21, 2027", image: "assets/products/pre-lorcana-box.jpg" },
    { game: "lorcana", name: "Azurite Sea Starter Deck (Amber & Ruby)", price: 850, color: "green", releaseDate: "Feb 21, 2027", image: "assets/products/pre-lorcana-starter.jpg" },
    { game: "riftbound", name: "Riftbound: Spiritforged Booster Display", price: 5400, color: "green", releaseDate: "Mar 7, 2027", image: "assets/products/pre-rift-box.jpg" },
    { game: "riftbound", name: "Riftbound Origins Champion Deck — Viktor", price: 1150, color: "orange", releaseDate: "Mar 14, 2027", image: "assets/products/pre-rift-champ.jpg" },
  ];

  // Normalized lists
  const singles = RAW_SINGLES.map((item, index) => ({
    ...item,
    id: `single-${index}`,
    section: "singles",
    tag: "SINGLE CARD",
  }));

  const gamePackCounters = {};
  const packs = [
    ...FEATURED_FIGMA_ITEMS,
    ...RAW_PACKS.map((item) => {
      const index = gamePackCounters[item.game] || 0;
      gamePackCounters[item.game] = index + 1;
      return {
        ...item,
        id: `pack-${item.game}-${index}`,
        section: "packs",
        type: "Pack or Box",
        foil: false,
        tag: "PACKS & BOXES",
      };
    }),
  ];

  const accessories = RAW_ACCESSORIES.map((item, index) => ({
    ...item,
    id: `accessory-${index}`,
    section: "accessories",
    game: "accessories",
    foil: false,
    tag: item.type.toUpperCase(),
  }));

  const preorders = RAW_PREORDERS.map((item, index) => ({
    ...item,
    id: item.id || `preorder-${index}`,
    section: "preorders",
    type: "Pre-order",
    foil: false,
    tag: "PRE-ORDER",
  }));

  function assignRarity(product) {
    if (product.rarity) {
      return {
        ...product,
        rarityRank: HM.RARITY_META?.[product.rarity]?.rank || product.rarityRank || 0,
      };
    }

    const name = (product.name || "").toLowerCase();
    if (/30th celebration/.test(name)) {
      return {
        ...product,
        rarity: "Secret Rare",
        rarityRank: HM.RARITY_META["Secret Rare"].rank,
      };
    }

    return { ...product, rarityRank: 0 };
  }

  // Randomly assign realistic discounts across the catalog on each session load
  const DISCOUNT_TIERS = [10, 15, 20, 25, 30];

  function applyDiscount(product, percent) {
    const rawSale = product.price * (1 - percent / 100);
    const salePrice = Math.max(50, Math.round(rawSale / 10) * 10);
    return {
      ...product,
      originalPrice: product.price,
      price: salePrice,
      discountPercent: percent,
      discountLabel: `${percent}% OFF`,
    };
  }

  function applyRandomDiscounts(items, rate = 0.3, guaranteedRules = []) {
    const guaranteedMap = new Map(guaranteedRules);
    return items.map((item) => {
      if (guaranteedMap.has(item.id)) {
        const pct = guaranteedMap.get(item.id);
        return applyDiscount(item, pct);
      }
      if (Math.random() < rate) {
        const pct = DISCOUNT_TIERS[Math.floor(Math.random() * DISCOUNT_TIERS.length)];
        return applyDiscount(item, pct);
      }
      return item;
    });
  }

  // Pick one of the featured 30th Celebration sets for a headline promo discount
  const headlineFeaturedId = Math.random() < 0.5 ? "featured-mewtwo-30th" : "featured-mew-30th";
  const headlineDiscount = [25, 30, 40, 50][Math.floor(Math.random() * 4)];

  const singlesWithRarity = applyRandomDiscounts(singles.map(assignRarity), 0.32);
  const packsWithRarity = applyRandomDiscounts(packs.map(assignRarity), 0.3, [
    [headlineFeaturedId, headlineDiscount],
  ]);
  const accessoriesWithRarity = applyRandomDiscounts(accessories.map(assignRarity), 0.3);
  const preordersWithRarity = applyRandomDiscounts(preorders.map(assignRarity), 0.25);

  const storefrontProducts = [...packsWithRarity, ...singlesWithRarity, ...accessoriesWithRarity];
  const allProducts = [...storefrontProducts, ...preordersWithRarity];
  const discountedProducts = allProducts.filter((product) => Boolean(product.originalPrice));
  const productById = new Map(allProducts.map((product) => [product.id, product]));

  HM.catalog = {
    featured: packsWithRarity.filter((p) => p.id === "featured-mewtwo-30th" || p.id === "featured-mew-30th"),
    storefrontProducts,
    singles: singlesWithRarity,
    packs: packsWithRarity,
    accessories: accessoriesWithRarity,
    preorders: preordersWithRarity,
    discounted: discountedProducts,
    allProducts,
    productById,
  };
})();
