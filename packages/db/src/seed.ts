import { db } from "@repo/db";
import { products } from "@repo/db/models";

const catalog = [
  {
    name: "Canvas Tote",
    description: "Everyday cotton tote with an interior pocket.",
    price: "24.00",
    stock: 18,
  },
  {
    name: "Ceramic Mug",
    description: "Matte 350ml mug for coffee or tea.",
    price: "16.50",
    stock: 24,
  },
  {
    name: "Desk Lamp",
    description: "Warm LED lamp with a dimmable switch.",
    price: "49.99",
    stock: 9,
  },
  {
    name: "Notebook Set",
    description: "Three dotted notebooks with recycled covers.",
    price: "18.00",
    stock: 30,
  },
  {
    name: "Wireless Mouse",
    description: "Quiet click mouse with USB-C charging.",
    price: "29.90",
    stock: 12,
  },
  {
    name: "Linen Throw",
    description: "Lightweight throw for a sofa or reading chair.",
    price: "64.00",
    stock: 7,
  },
  {
    name: "Water Bottle",
    description: "Insulated 750ml bottle that keeps drinks cold.",
    price: "22.00",
    stock: 20,
  },
  {
    name: "Wool Beanie",
    description: "Soft merino beanie in a single size.",
    price: "27.50",
    stock: 14,
  },
  {
    name: "Oak Serving Board",
    description: "Small board for bread, cheese, or fruit.",
    price: "38.00",
    stock: 6,
  },
  {
    name: "Last Unit Headphones",
    description: "Demo pair reserved for the last-stock checkout case.",
    price: "79.00",
    stock: 1,
  },
];

async function seed() {
  const existing = await db.select({ id: products.id }).from(products).limit(1);

  if (existing.length > 0) {
    console.log("Products already seeded — nothing to insert.");
    return;
  }

  await db.insert(products).values(catalog);
  console.log(`Seeded ${catalog.length} products.`);
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
