import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { LEONE_SYMBOL } from "../src/lib/money";
import { slugify } from "../src/lib/slug";

const prisma = new PrismaClient();

const sampleProducts = [
  {
    name: "Velvet Oud",
    slug: "velvet-oud",
    size: "100ml",
    category: "Perfume",
    price: 18500,
    featured: true,
    bestSeller: true,
    inStock: true,
    sortOrder: 0,
    scentNotes: "Oud, rose, smoked vanilla",
    description:
      "A deep evening perfume with soft oud, rose, and a warm vanilla trail. Made for nights when you want to be remembered without arriving loudly.",
    imageUrl:
      "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Citrus Dawn",
    slug: "citrus-dawn",
    size: "50ml",
    category: "Perfume",
    price: 9600,
    featured: true,
    bestSeller: false,
    inStock: true,
    sortOrder: 1,
    scentNotes: "Bergamot, neroli, clean musk",
    description:
      "Bright bergamot and neroli over clean musk. A small bottle of morning light that stays fresh close to the skin.",
    imageUrl:
      "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Ocean Mist",
    slug: "ocean-mist",
    size: "150ml",
    category: "Body spray",
    price: 6500,
    featured: false,
    bestSeller: false,
    inStock: true,
    sortOrder: 2,
    scentNotes: "Sea salt, cucumber, driftwood",
    description:
      "A light body spray with sea salt, cucumber, and a hint of driftwood. Easy to reapply through a warm day.",
    imageUrl:
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Rose Atelier",
    slug: "rose-atelier",
    size: "100ml",
    category: "Perfume",
    price: 16000,
    featured: false,
    bestSeller: true,
    inStock: true,
    sortOrder: 3,
    scentNotes: "Rose, peony, cedar",
    description:
      "Crushed rose, peony, and a quiet cedar base. Romantic, but not sugary, and easy to wear in the afternoon.",
    imageUrl:
      "https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Night Amber",
    slug: "night-amber",
    size: "50ml",
    category: "Perfume",
    price: 14500,
    featured: false,
    bestSeller: false,
    inStock: false,
    sortOrder: 4,
    scentNotes: "Amber, tonka, spiced plum",
    description:
      "Amber, tonka, and spiced plum. A richer scent for cooler evenings. Ask about restock if the bottle is gone.",
    imageUrl:
      "https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Fresh Linen",
    slug: "fresh-linen",
    size: "200ml",
    category: "Body spray",
    price: 5500,
    featured: false,
    bestSeller: false,
    inStock: true,
    sortOrder: 5,
    scentNotes: "Cotton, white tea, soft powder",
    description:
      "Clean cotton, white tea, and soft powder. A body spray for after a shower or a long day out.",
    imageUrl:
      "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=1200&q=80",
  },
];

const sampleShop = {
  name: "Sample Scents",
  whatsappNumber: "232201234567",
  tagline: "Soft scents, made to be worn",
};

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing ${name}. Add it to .env before seeding.`);
  }
  return value;
}

async function main() {
  const slug = slugify(required("HOME_BUSINESS_SLUG"));

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("HOME_BUSINESS_SLUG must use lowercase letters, numbers, and hyphens.");
  }

  const business = await prisma.business.upsert({
    where: { slug },
    update: {
      name: sampleShop.name,
      whatsappNumber: sampleShop.whatsappNumber,
      currency: LEONE_SYMBOL,
      tagline: sampleShop.tagline,
    },
    create: {
      name: sampleShop.name,
      slug,
      whatsappNumber: sampleShop.whatsappNumber,
      currency: LEONE_SYMBOL,
      tagline: sampleShop.tagline,
    },
  });

  await prisma.siteSetting.upsert({
    where: { businessId_key: { businessId: business.id, key: "heroHeadline" } },
    update: {},
    create: {
      businessId: business.id,
      key: "heroHeadline",
      value: "Scents for the way you move",
    },
  });
  await prisma.siteSetting.upsert({
    where: { businessId_key: { businessId: business.id, key: "announcement" } },
    update: {},
    create: {
      businessId: business.id,
      key: "announcement",
      value: "Order on WhatsApp and we will confirm what is in stock.",
    },
  });

  const categoryNames = ["Perfume", "Body spray", "Bags", "Shoes"];
  const categoryIds = new Map<string, string>();
  for (const [index, name] of categoryNames.entries()) {
    const category = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name, sortOrder: index },
    });
    categoryIds.set(name, category.id);
  }

  for (const product of sampleProducts) {
    const categoryId = categoryIds.get(product.category);
    if (!categoryId) {
      throw new Error(`Missing category ${product.category}`);
    }
    const data = {
      name: product.name,
      description: product.description,
      price: product.price,
      size: product.size,
      categoryId,
      scentNotes: product.scentNotes,
      imageUrl: product.imageUrl,
      inStock: product.inStock,
      isVisible: true,
      featured: product.featured,
      bestSeller: product.bestSeller,
      sortOrder: product.sortOrder,
    };
    await prisma.product.upsert({
      where: { businessId_slug: { businessId: business.id, slug: product.slug } },
      update: data,
      create: {
        businessId: business.id,
        slug: product.slug,
        ...data,
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
