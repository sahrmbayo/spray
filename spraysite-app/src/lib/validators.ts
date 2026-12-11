import { z } from "zod";
import { parseMajorPrice } from "@/lib/money";

export function fieldErrorsFromZod(error: z.ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

function optionalUrl() {
  return z
    .string()
    .trim()
    .max(300)
    .superRefine((value, ctx) => {
      if (value === "") return;
      try {
        const url = new URL(value);
        if (url.protocol !== "http:" && url.protocol !== "https:") {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Enter a full link, including https://.",
          });
        }
      } catch {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter a full link, including https://.",
        });
      }
    })
    .transform((value) => (value === "" ? null : value));
}

const slugField = z
  .string()
  .trim()
  .min(1, "Enter a link name.")
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens.");

const whatsappField = z
  .string()
  .trim()
  .regex(/^\d{8,15}$/, "Use digits only, with the country code and no plus sign.");

const emailField = z
  .string()
  .trim()
  .email("Enter an email address.")
  .max(200)
  .transform((value) => value.toLowerCase());

export const loginSchema = z.object({
  email: z.string().trim().email("Enter the email you were given."),
  password: z.string().min(1, "Enter your password."),
});

export const accountSchema = z.object({
  email: emailField,
  currentPassword: z.string().min(1, "Enter your current password."),
  newPassword: z.string().max(200),
});

export const categoryNameSchema = z.string().trim().min(1, "Enter a category name.").max(40);

export const ownerPasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password."),
  newPassword: z.string().min(8, "Use at least 8 characters.").max(200),
});

export const productFieldsSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(120),
  slug: slugField,
  description: z.string().trim().min(1, "Enter a description.").max(5000),
  price: z
    .string()
    .trim()
    .refine((value) => parseMajorPrice(value) !== null, "Enter a price like 45.00."),
  size: z.string().trim().min(1, "Enter a size.").max(40),
  categoryId: z.string().trim().min(1, "Choose a category."),
  scentNotes: z
    .string()
    .trim()
    .max(500)
    .transform((value) => (value === "" ? null : value)),
  sortOrder: z
    .string()
    .trim()
    .regex(/^\d+$/, "Enter a whole number.")
    .transform((value) => Number(value))
    .refine((value) => value <= 10000, "Use 10000 or less."),
});

export const shopSettingsSchema = z.object({
  name: z.string().trim().min(1, "Enter the shop name.").max(80),
  tagline: z.string().trim().max(180),
  place: z.string().trim().max(80),
  whatsappNumber: whatsappField,
  instagramUrl: optionalUrl(),
  facebookUrl: optionalUrl(),
  tiktokUrl: optionalUrl(),
  heroHeadline: z.string().trim().min(1, "Enter a headline.").max(140),
  announcement: z.string().trim().max(240),
});

export const businessSchema = z.object({
  name: z.string().trim().min(1, "Enter the shop name.").max(80),
  slug: slugField,
  whatsappNumber: whatsappField,
  tagline: z.string().trim().max(180),
  place: z.string().trim().max(80),
  instagramUrl: optionalUrl(),
  facebookUrl: optionalUrl(),
  tiktokUrl: optionalUrl(),
  ownerEmail: z
    .string()
    .trim()
    .email("Enter the owner's email.")
    .max(200)
    .transform((value) => value.toLowerCase()),
  ownerPassword: z.string().max(200),
});
