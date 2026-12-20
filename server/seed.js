require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("./models/User");
const Category = require("./models/Category");
const Product = require("./models/Product");
const Feature = require("./models/Feature");

const DEFAULT_CATEGORIES = [
  { slug: "men", label: "Men", description: "Men's apparel and essentials" },
  { slug: "women", label: "Women", description: "Women's clothing and style" },
  { slug: "kids", label: "Kids", description: "Kids wear and everyday outfits" },
  { slug: "accessories", label: "Accessories", description: "Watches, bags, and accessories" },
  { slug: "footwear", label: "Footwear", description: "Sneakers, boots, and casual shoes" },
];

const DEFAULT_PRODUCTS = [
  {
    title: "White Sneakers",
    description:
      "Clean minimalist white sneakers crafted with breathable mesh and cushioned rubber sole for all-day comfort.",
    category: "footwear",
    brand: "nike",
    price: 1999,
    salePrice: 1499,
    totalStock: 25,
    averageReview: 4.7,
    image:
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Classic Denim Jacket",
    description:
      "Tailored mid-wash cotton denim jacket with button-flap chest pockets and a relaxed modern fit.",
    category: "men",
    brand: "levi",
    price: 3499,
    salePrice: 2799,
    totalStock: 18,
    averageReview: 4.5,
    image:
      "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Floral Summer Midi Dress",
    description:
      "Lightweight woven midi dress with soft pleated waist and breathable cotton lining.",
    category: "women",
    brand: "zara",
    price: 2999,
    salePrice: 2299,
    totalStock: 15,
    averageReview: 4.6,
    image:
      "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Kids Graphic Hoodie",
    description:
      "Soft brushed-fleece pullover hoodie designed for warmth, durability, and everyday play.",
    category: "kids",
    brand: "h&m",
    price: 1299,
    salePrice: 999,
    totalStock: 30,
    averageReview: 4.4,
    image:
      "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Chronograph Leather Watch",
    description:
      "Stainless steel case paired with genuine leather strap and water-resistant quartz movement.",
    category: "accessories",
    brand: "zara",
    price: 4999,
    salePrice: 3999,
    totalStock: 12,
    averageReview: 4.8,
    image:
      "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Ultraboost Running Shoes",
    description:
      "Responsive cushioning and knit upper engineered for high-mileage road running.",
    category: "footwear",
    brand: "adidas",
    price: 5499,
    salePrice: 4499,
    totalStock: 20,
    averageReview: 4.8,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Slim Fit Oxford Shirt",
    description:
      "Crisp 100% cotton Oxford shirt suitable for office wear and smart-casual weekends.",
    category: "men",
    brand: "h&m",
    price: 1799,
    salePrice: 1399,
    totalStock: 22,
    averageReview: 4.3,
    image:
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Minimalist Leather Tote",
    description:
      "Spacious structured everyday tote bag with interior laptop sleeve and zip closure.",
    category: "accessories",
    brand: "puma",
    price: 2599,
    salePrice: 1999,
    totalStock: 4,
    averageReview: 4.5,
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80",
  },
];

const DEFAULT_FEATURES = [
  {
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80",
  },
  {
    image:
      "https://images.unsplash.com/photo-1483985988635-7672835d67b3?auto=format&fit=crop&w=1600&q=80",
  },
];

async function seedData() {
  // 1. Seed admin & sample customer
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@shopzy.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@123";
  let adminUser = await User.findOne({ email: adminEmail });
  if (!adminUser) {
    const hash = await bcrypt.hash(adminPassword, 12);
    adminUser = await User.create({
      userName: "Admin",
      email: adminEmail,
      password: hash,
      role: "admin",
    });
    console.log("Created admin user:", adminEmail);
  } else {
    console.log("Admin user already exists:", adminEmail);
  }

  const customerEmail = "user@shopzy.com";
  let customerUser = await User.findOne({ email: customerEmail });
  if (!customerUser) {
    const hash = await bcrypt.hash("User@123", 12);
    customerUser = await User.create({
      userName: "DemoCustomer",
      email: customerEmail,
      password: hash,
      role: "user",
    });
    console.log("Created demo customer:", customerEmail);
  } else {
    console.log("Demo customer already exists:", customerEmail);
  }

  // 2. Seed categories
  for (const cat of DEFAULT_CATEGORIES) {
    await Category.updateOne(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true }
    );
  }
  console.log("Verified default categories:", DEFAULT_CATEGORIES.length);

  // 3. Seed products if empty
  const existingProductCount = await Product.countDocuments();
  if (existingProductCount === 0) {
    await Product.insertMany(DEFAULT_PRODUCTS);
    console.log("Seeded products:", DEFAULT_PRODUCTS.length);
  } else {
    console.log("Products already exist:", existingProductCount);
  }

  // 4. Seed feature banners if empty
  const existingFeatureCount = await Feature.countDocuments();
  if (existingFeatureCount === 0) {
    await Feature.insertMany(DEFAULT_FEATURES);
    console.log("Seeded feature banners:", DEFAULT_FEATURES.length);
  } else {
    console.log("Feature banners already exist:", existingFeatureCount);
  }
}

async function seedDatabase() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is required in server/.env");
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB:", mongoose.connection.name);

  await seedData();

  await mongoose.disconnect();
  console.log("Seed completed successfully.");
}

if (require.main === module) {
  seedDatabase().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
}

module.exports = { seedData };

