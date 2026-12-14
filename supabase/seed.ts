// Sample data and test accounts. Safe to run more than once.
// Run with: npm run seed
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}. Add it to .env.local.`);
  return value;
}

const db = createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
  auth: { persistSession: false, autoRefreshToken: false },
});

type Row = [name: string, unit: string, price: number, stock: number];

const catalogue: { name: string; slug: string; colour: string; products: Row[] }[] = [
  {
    name: "Fruits & veg", slug: "fruits-veg", colour: "#3f7d4e",
    products: [
      ["Tomato", "500 g", 35, 60], ["Onion", "1 kg", 45, 80], ["Potato", "1 kg", 40, 80],
      ["Banana", "6 pcs", 50, 40], ["Apple", "1 kg", 180, 30], ["Spinach", "250 g", 25, 4],
      ["Carrot", "500 g", 30, 45],
    ],
  },
  {
    name: "Dairy", slug: "dairy", colour: "#3d6a8f",
    products: [
      ["Toned Milk", "1 L", 64, 50], ["Paneer", "200 g", 90, 3], ["Butter", "100 g", 60, 35],
      ["Curd", "400 g", 40, 30], ["Cheese Slices", "200 g", 145, 25], ["Fresh Cream", "250 ml", 70, 20],
      ["Ghee", "500 ml", 340, 18],
    ],
  },
  {
    name: "Staples", slug: "staples", colour: "#8a6a2f",
    products: [
      ["Toor Dal", "1 kg", 160, 40], ["Basmati Rice", "5 kg", 380, 25], ["Wheat Atta", "5 kg", 260, 30],
      ["Sugar", "1 kg", 48, 60], ["Salt", "1 kg", 28, 70], ["Sunflower Oil", "1 L", 150, 40],
      ["Chana Dal", "500 g", 70, 35],
    ],
  },
  {
    name: "Snacks", slug: "snacks", colour: "#a0522d",
    products: [
      ["Brown Bread", "400 g", 45, 0], ["Salted Biscuits", "200 g", 30, 50], ["Potato Chips", "150 g", 50, 45],
      ["Roasted Peanuts", "200 g", 55, 30], ["Instant Noodles", "280 g", 56, 55], ["Digestive Biscuits", "250 g", 60, 40],
      ["Namkeen Mix", "400 g", 95, 28],
    ],
  },
  {
    name: "Beverages", slug: "beverages", colour: "#6b4c8a",
    products: [
      ["Tea Leaves", "500 g", 240, 30], ["Instant Coffee", "100 g", 210, 22], ["Orange Juice", "1 L", 110, 26],
      ["Mango Drink", "1 L", 90, 34], ["Soda Water", "750 ml", 25, 48], ["Green Tea", "100 g", 180, 15],
      ["Coconut Water", "200 ml", 40, 38],
    ],
  },
  {
    name: "Household", slug: "household", colour: "#4a5a66",
    products: [
      ["Dishwash Liquid", "500 ml", 105, 30], ["Detergent Powder", "1 kg", 130, 28], ["Floor Cleaner", "1 L", 165, 20],
      ["Bath Soap", "4 pcs", 140, 40], ["Toothpaste", "150 g", 95, 36], ["Garbage Bags", "30 pcs", 85, 24],
      ["Paper Towels", "2 pcs", 120, 18],
    ],
  },
];

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Our own simple illustration, so there are no image rights to clear.
function picture(name: string, unit: string, colour: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600">
  <rect width="600" height="600" fill="#f1f3ee"/>
  <circle cx="300" cy="245" r="165" fill="${colour}"/>
  <text x="300" y="295" font-family="Arial, sans-serif" font-size="150" font-weight="700" fill="#ffffff" text-anchor="middle">${xml(name[0])}</text>
  <text x="300" y="490" font-family="Arial, sans-serif" font-size="44" font-weight="700" fill="#1c2321" text-anchor="middle">${xml(name)}</text>
  <text x="300" y="545" font-family="Arial, sans-serif" font-size="32" fill="#55605a" text-anchor="middle">${xml(unit)}</text>
</svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function seedCatalogue() {
  const { data: categories, error } = await db
    .from("categories")
    .upsert(catalogue.map(({ name, slug }) => ({ name, slug })), { onConflict: "slug" })
    .select("id, slug");
  if (error) throw error;

  const { data: existing, error: readError } = await db.from("products").select("name");
  if (readError) throw readError;
  const have = new Set(existing.map((p) => p.name));

  for (const category of catalogue) {
    const categoryId = categories.find((c) => c.slug === category.slug)!.id;
    for (const [name, unit, price, stock] of category.products) {
      if (have.has(name)) continue;
      const path = `products/${slugify(name)}.png`;
      const upload = await db.storage
        .from("product-images")
        .upload(path, await picture(name, unit, category.colour), { contentType: "image/png", upsert: true });
      if (upload.error) throw upload.error;
      const insert = await db
        .from("products")
        .insert({ category_id: categoryId, name, unit, price, stock, image: path });
      if (insert.error) throw insert.error;
    }
  }
}

async function seedUser(email: string, password: string, name: string, role: "user" | "admin") {
  const created = await db.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name },
  });
  let id = created.data.user?.id;
  if (!id) {
    if (created.error?.code !== "email_exists") throw created.error;
    const list = await db.auth.admin.listUsers({ perPage: 1000 });
    if (list.error) throw list.error;
    id = list.data.users.find((u) => u.email === email)?.id;
    if (!id) throw new Error(`Could not find the existing account ${email}`);
  }
  const { error } = await db.from("profiles").update({ role }).eq("id", id);
  if (error) throw error;
}

async function main() {
  await seedCatalogue();

  const coupon = await db.from("coupons").upsert(
    { code: "FIRST10", percent: 10, minimum: 499, expiry: "2027-03-31", active: true },
    { onConflict: "code" },
  );
  if (coupon.error) throw coupon.error;

  await seedUser(env("SEED_ADMIN_EMAIL"), env("SEED_ADMIN_PASSWORD"), "Store Admin", "admin");
  await seedUser(env("SEED_SHOPPER_EMAIL"), env("SEED_SHOPPER_PASSWORD"), "Demo Shopper", "user");

  const { count } = await db.from("products").select("*", { count: "exact", head: true });
  console.log(`Seed complete: ${catalogue.length} categories, ${count} products, 2 accounts.`);
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
