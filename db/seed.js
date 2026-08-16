// db/seed.js
// Populates the catalog with starter products. Safe to run more than once -
// it only inserts when the table is empty. Runs automatically on server
// start, and can also be run by hand with `npm run seed`.

const db = require("./database");

const PRODUCTS = [
  {
    sku: "KC-001",
    name: "Kessel Gooseneck Kettle",
    description:
      "A 900ml stainless kettle with a slow, controlled pour for even saturation. Stovetop and induction safe, with a built-in thermometer dial.",
    price_cents: 6900,
    category: "Brewing Gear",
    image: "kettle.svg",
    stock: 24,
  },
  {
    sku: "KC-002",
    name: "Fieldnote Pour-Over Dripper",
    description:
      "Ceramic dripper with spiral ribs that keep water moving and grounds evenly extracted. Fits most standard filters and 1-2 mugs.",
    price_cents: 3200,
    category: "Brewing Gear",
    image: "dripper.svg",
    stock: 40,
  },
  {
    sku: "KC-003",
    name: "Low Hum Hand Grinder",
    description:
      "Conical steel burrs, 38 click-stop settings from espresso to French press, and a walnut handle that folds flat for travel.",
    price_cents: 8900,
    category: "Brewing Gear",
    image: "grinder.svg",
    stock: 15,
  },
  {
    sku: "KC-004",
    name: "Amara Natural, Ethiopia",
    description:
      "Light roast, washed at altitude in Guji. Notes of blueberry, jasmine, and brown sugar. 340g bag, roasted to order.",
    price_cents: 2100,
    category: "Whole Bean",
    image: "beans-ethiopia.svg",
    stock: 60,
  },
  {
    sku: "KC-005",
    name: "Cordillera Blend, Colombia",
    description:
      "Medium roast built for pour-over or drip. Notes of caramel, red apple, and toasted almond. 340g bag.",
    price_cents: 1900,
    category: "Whole Bean",
    image: "beans-colombia.svg",
    stock: 55,
  },
  {
    sku: "KC-006",
    name: "Late Shift Decaf, Peru",
    description:
      "Swiss water processed, medium-dark roast with notes of dark chocolate and dried fig. 340g bag.",
    price_cents: 2000,
    category: "Whole Bean",
    image: "beans-decaf.svg",
    stock: 30,
  },
  {
    sku: "KC-007",
    name: "Unbleached Paper Filters (100ct)",
    description:
      "Oxygen-cleaned cone filters sized for the Fieldnote dripper and most standard 2-cup drippers. No papery aftertaste.",
    price_cents: 850,
    category: "Accessories",
    image: "filters.svg",
    stock: 100,
  },
  {
    sku: "KC-008",
    name: "Ledger Brew Scale",
    description:
      "0.1g precision with a built-in timer and auto-tare, so you can dial in ratio and pour time on every cup.",
    price_cents: 4500,
    category: "Accessories",
    image: "scale.svg",
    stock: 20,
  },
  {
    sku: "KC-009",
    name: "Double-Wall Tasting Cup",
    description:
      "4oz borosilicate glass, double-walled to hold temperature without scalding your hands. Sold as a single cup.",
    price_cents: 1400,
    category: "Accessories",
    image: "cup.svg",
    stock: 45,
  },
];

function seed() {
  const count = db.prepare("SELECT COUNT(*) AS n FROM products").get().n;
  if (count > 0) {
    console.log(`Products table already has ${count} rows - skipping seed.`);
    return;
  }

  const insert = db.prepare(`
    INSERT INTO products (sku, name, description, price_cents, category, image, stock)
    VALUES (@sku, @name, @description, @price_cents, @category, @image, @stock)
  `);

  const insertMany = db.transaction((rows) => {
    for (const row of rows) insert.run(row);
  });

  insertMany(PRODUCTS);
  console.log(`Seeded ${PRODUCTS.length} products.`);
}

seed();

module.exports = seed;
