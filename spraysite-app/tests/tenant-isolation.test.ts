import "dotenv/config";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { updateOwnedShopProfile } from "@/lib/businesses";
import { pickShopHighlights, type ShopCard } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { formatPrice, LEONE_CODE, LEONE_SYMBOL, currencyCode } from "@/lib/money";
import { NotFoundError } from "@/lib/errors";
import { detectImageType, imageValidationError } from "@/lib/images";
import {
  createOwnedProduct,
  deleteOwnedProduct,
  getOwnedProduct,
  getPublicProducts,
  listOwnedProducts,
  updateOwnedProduct,
  type ProductInput,
} from "@/lib/products";
import { getSettingsMap, saveOwnedSettings } from "@/lib/settings";
import { uploadImageForBusiness, type ImageStorage } from "@/lib/storage";
import { buildWhatsAppLink, generalContactMessage, productOrderMessage } from "@/lib/whatsapp";

const stamp = Date.now().toString(36);

function productInput(overrides: Partial<ProductInput> = {}): ProductInput {
  return {
    name: "Test spray",
    slug: `test-spray-${stamp}`,
    description: "A test scent.",
    price: 1000,
    size: "50ml",
    categoryId: "",
    scentNotes: null,
    imageUrl: null,
    imagePublicId: null,
    inStock: true,
    isVisible: true,
    featured: false,
    bestSeller: false,
    sortOrder: 0,
    ...overrides,
  };
}

describe("uploads and messages", () => {
  it("stores the file under the session business, ignoring a posted business id", async () => {
    const folders: string[] = [];
    const storage: ImageStorage = {
      async upload(input) {
        folders.push(input.businessId);
        return {
          url: "https://example.com/photo.jpg",
          publicId: `businesses/${input.businessId}/photo`,
        };
      },
      async delete() {
        return undefined;
      },
    };

    await uploadImageForBusiness({
      sessionBusinessId: "businessA",
      clientBusinessId: "businessB",
      file: {
        data: Buffer.from([0xff, 0xd8, 0xff]),
        filename: "a.jpg",
        contentType: "image/jpeg",
      },
      storage,
    });

    expect(folders).toEqual(["businessA"]);
  });

  it("accepts jpeg, png, and webp, and rejects other files", () => {
    expect(detectImageType(Buffer.from([0xff, 0xd8, 0xff, 0x00]))).toBe("image/jpeg");
    expect(detectImageType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0]))).toBe("image/png");
    const webp = Buffer.alloc(12);
    webp.write("RIFF", 0);
    webp.write("WEBP", 8);
    expect(detectImageType(webp)).toBe("image/webp");
    expect(imageValidationError(Buffer.from("not-an-image"))).toMatch(/JPG/);
    const tooBig = Buffer.alloc(5 * 1024 * 1024 + 1);
    tooBig[0] = 0xff;
    tooBig[1] = 0xd8;
    tooBig[2] = 0xff;
    expect(imageValidationError(tooBig)).toMatch(/5 MB/);
  });

  it("builds the WhatsApp order and contact links", () => {
    expect(
      productOrderMessage({
        businessName: "Atelier",
        productName: "Velvet Oud",
        size: "100ml",
        priceLabel: "GH₵185.00",
        productUrl: "https://example.com/s/atelier/products/velvet-oud",
      }),
    ).toBe(
      "Hi Atelier, I'm interested in the Velvet Oud (100ml) listed at GH₵185.00. Is it available? This message is from the Atelier website. https://example.com/s/atelier/products/velvet-oud",
    );
    expect(generalContactMessage("Atelier")).toBe(
      "Hi Atelier, I'd like to ask about your shop. This message is from the Atelier website.",
    );
    expect(buildWhatsAppLink("+233 20 123 4567", "Hello world")).toBe(
      "https://wa.me/233201234567?text=Hello%20world",
    );
  });

  it("shows prices in the new Sierra Leonean leone", () => {
    expect(formatPrice(18500, LEONE_SYMBOL)).toBe("NLe 185.00");
    expect(currencyCode(LEONE_SYMBOL)).toBe(LEONE_CODE);
  });

  it("splits new arrivals, popular sprays, and best sellers", () => {
    const cards = ["a", "b", "c", "d", "e"].map((id, index) => ({
      id,
      createdAt: `2026-01-0${index + 1}T00:00:00.000Z`,
      featured: id === "a",
      bestSeller: id === "c",
    })) as ShopCard[];
    const highlights = pickShopHighlights(cards);
    expect(highlights.arrivals.map((card) => card.id)).toEqual(["e", "d", "c", "b"]);
    expect(highlights.popular.map((card) => card.id)).toEqual(["a"]);
    expect(highlights.bestSelling.map((card) => card.id)).toEqual(["c"]);
  });
});

describe("one owner cannot access another shop", () => {
  let businessA = "";
  let businessB = "";
  let productA = "";
  let productB = "";
  let categoryId = "";

  beforeAll(async () => {
    await prisma.business.deleteMany({
      where: { slug: { startsWith: "isolation-" } },
    });
    const category = await prisma.category.create({
      data: { name: `Isolation category ${stamp}`, sortOrder: 0 },
    });
    categoryId = category.id;

    const shopA = await prisma.business.create({
      data: {
        name: "Isolation A",
        slug: `isolation-a-${stamp}`,
        whatsappNumber: "233200000001",
        currency: "GH₵",
        tagline: "Shop A",
      },
    });
    const shopB = await prisma.business.create({
      data: {
        name: "Isolation B",
        slug: `isolation-b-${stamp}`,
        whatsappNumber: "233200000002",
        currency: "$",
        tagline: "Shop B",
      },
    });
    businessA = shopA.id;
    businessB = shopB.id;

    const createdA = await createOwnedProduct(
      businessA,
      productInput({ slug: `spray-a-${stamp}`, name: "Spray A", categoryId }),
      businessB,
    );
    const createdB = await createOwnedProduct(
      businessB,
      productInput({ slug: `spray-b-${stamp}`, name: "Spray B", categoryId }),
      businessA,
    );
    productA = createdA.id;
    productB = createdB.id;
    expect(createdA.businessId).toBe(businessA);
    expect(createdB.businessId).toBe(businessB);

    await saveOwnedSettings(businessA, { heroHeadline: "Headline A", announcement: "Note A" });
    await saveOwnedSettings(businessB, { heroHeadline: "Headline B", announcement: "Note B" });
  });

  afterAll(async () => {
    await prisma.business.deleteMany({
      where: { slug: { startsWith: "isolation-" } },
    });
    await prisma.category.deleteMany({ where: { id: categoryId } });
    await prisma.$disconnect();
  });

  it("does not list another shop's products", async () => {
    const listed = await listOwnedProducts(businessA);
    const ids = listed.map((item) => item.id);
    expect(ids).toContain(productA);
    expect(ids).not.toContain(productB);
  });

  it("does not read, update, or delete another shop's product", async () => {
    await expect(getOwnedProduct(businessA, productB)).rejects.toBeInstanceOf(NotFoundError);
    await expect(
      updateOwnedProduct(
        businessA,
        productB,
        productInput({ name: "Stolen", slug: `stolen-${stamp}`, categoryId }),
        businessB,
      ),
    ).rejects.toBeInstanceOf(NotFoundError);

    const unchanged = await prisma.product.findUnique({ where: { id: productB } });
    expect(unchanged?.name).toBe("Spray B");
    expect(unchanged?.businessId).toBe(businessB);

    await expect(deleteOwnedProduct(businessA, productB)).rejects.toBeInstanceOf(NotFoundError);
    expect(await prisma.product.findUnique({ where: { id: productB } })).not.toBeNull();
  });

  it("keeps a new product on the session shop when the form posts another business id", async () => {
    const created = await createOwnedProduct(
      businessA,
      productInput({ slug: `owned-a-${stamp}`, name: "Owned by A", categoryId }),
      businessB,
    );
    expect(created.businessId).toBe(businessA);
  });

  it("does not change another shop's settings or WhatsApp number", async () => {
    await saveOwnedSettings(
      businessA,
      { heroHeadline: "Changed A", announcement: "Changed note" },
      businessB,
    );
    await updateOwnedShopProfile(
      businessA,
      {
        name: "Updated A",
        tagline: "Updated A",
        place: "Freetown",
        whatsappNumber: "233200000009",
        instagramUrl: null,
        facebookUrl: null,
        tiktokUrl: null,
      },
      businessB,
    );

    const settingsB = await getSettingsMap(businessB);
    const shopB = await prisma.business.findUnique({ where: { id: businessB } });
    expect(settingsB.heroHeadline).toBe("Headline B");
    expect(shopB?.name).toBe("Isolation B");
    expect(shopB?.tagline).toBe("Shop B");
    expect(shopB?.whatsappNumber).toBe("233200000002");
    expect(shopB?.currency).toBe("$");
    const settingsA = await getSettingsMap(businessA);
    expect(settingsA.heroHeadline).toBe("Changed A");
  });

  it("shows only visible products from that shop", async () => {
    const hidden = await createOwnedProduct(
      businessA,
      productInput({ slug: `hidden-${stamp}`, name: "Hidden", isVisible: false, categoryId }),
    );
    const visible = await getPublicProducts(businessA);
    expect(visible.map((item) => item.id)).not.toContain(hidden.id);
    expect(visible.map((item) => item.id)).toContain(productA);
    const otherShop = await getPublicProducts(businessB);
    expect(otherShop.map((item) => item.id)).not.toContain(productA);
  });
});
