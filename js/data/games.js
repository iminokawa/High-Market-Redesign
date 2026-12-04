/**
 * Supported trading card games and their filter categories.
 * Add a new game entry here to make it available across catalogs and events.
 */
(() => {
  const HM = (window.HighMarket = window.HighMarket || {});

  HM.RARITY_META = {
    Common: { rank: 1, tier: "common" },
    Uncommon: { rank: 2, tier: "uncommon" },
    Rare: { rank: 3, tier: "rare" },
    "Double Rare": { rank: 4, tier: "super" },
    "Super Rare": { rank: 4, tier: "super" },
    Epic: { rank: 5, tier: "ultra" },
    "Ultra Rare": { rank: 5, tier: "ultra" },
    "Mythic Rare": { rank: 6, tier: "mythic" },
    Legendary: { rank: 6, tier: "mythic" },
    "Special Illustration Rare": { rank: 7, tier: "chase" },
    Enchanted: { rank: 7, tier: "chase" },
    "Secret Rare": { rank: 7, tier: "chase" },
  };

  HM.GAMES = {
    mtg: {
      name: "Magic: The Gathering",
      short: "MTG",
      filterLabel: "Colors",
      types: ["White", "Blue", "Black", "Red", "Green", "Colorless"],
    },
    pokemon: {
      name: "Pokémon",
      short: "Pokémon",
      filterLabel: "Elements",
      types: [
        "Grass",
        "Fire",
        "Water",
        "Lightning",
        "Psychic",
        "Fighting",
        "Darkness",
        "Metal",
        "Fairy",
        "Dragon",
        "Colorless",
      ],
    },
    lorcana: {
      name: "Lorcana",
      short: "Lorcana",
      filterLabel: "Inks",
      types: ["Amber", "Amethyst", "Emerald", "Ruby", "Sapphire", "Steel"],
    },
    riftbound: {
      name: "Riftbound",
      short: "Riftbound",
      filterLabel: "Domains",
      types: ["Fury", "Calm", "Mind", "Body", "Chaos", "Order"],
    },
  };
})();
