import { z } from "zod";

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Gunakan huruf kecil, angka, dan tanda hubung");

const phoneSchema = z.string().trim().regex(/^[0-9+\s()-]{9,20}$/, "Nomor HP tidak valid");

export const leadSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2).max(100),
  nik: z.string().trim().regex(/^\d{16}$/, "NIK harus 16 digit"),
  birth_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal lahir tidak valid"),
  email: z.string().trim().email("Email tidak valid").max(150),
  phone: phoneSchema,
  phone_secondary: z.preprocess((value) => {
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    return trimmed === "" ? null : trimmed;
  }, phoneSchema.nullable()),
  address: z.string().trim().min(10).max(300),
  package_id: z.string().uuid(),
  consent: z.literal("true"),
  website: z.string().max(0).optional().default(""),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6),
});

export const salesSchema = z.object({
  full_name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  whatsapp: z.string().trim().regex(/^[0-9+\s()-]{9,20}$/),
  slug: slugSchema,
  password: z.string().min(8),
});

export const salesUpdateSchema = salesSchema.omit({ password: true, email: true }).extend({
  id: z.string().uuid(),
  active: z.enum(["true", "false"]),
});

const bonusSchema = z.preprocess((value) => {
  if (typeof value !== "string") return [];
  const trimmed = value.trim();
  if (!trimmed) return [];
  return trimmed
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}, z.array(z.string().min(1).max(120)).max(10));

const addonSchema = z.preprocess((value) => {
  if (typeof value !== "string") return [];
  const trimmed = value.trim();
  if (!trimmed) return [];
  return trimmed
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean)
    .map((description) => ({ description }));
}, z.array(z.object({ description: z.string().min(1).max(200) })).max(10));

const optionalNullableString = (max: number) =>
  z.preprocess((value) => {
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    return trimmed === "" ? null : trimmed;
  }, z.string().max(max).nullable());

const optionalNullableNumber = () =>
  z.preprocess((value) => {
    if (typeof value === "string" && value.trim() === "") return null;
    if (value === null || value === undefined) return null;
    return value;
  }, z.coerce.number().min(0).max(100_000_000).nullable());

const optionalNullableBoolean = () =>
  z.preprocess((value) => {
    if (value === "true" || value === true || value === "on") return true;
    if (value === "false" || value === false) return false;
    if (typeof value === "string" && value.trim() === "") return null;
    if (value === null || value === undefined) return null;
    return null;
  }, z.boolean().nullable());

const optionalNullableDate = () =>
  z.preprocess((value) => {
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    return trimmed === "" ? null : trimmed;
  }, z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable());

export const productSchema = z.object({
  name: z.string().trim().min(2).max(150),
  category: z.enum(["FTTH", "FWA", "COMBO"]),
  speed_mbps: z.coerce.number().int().positive().max(100_000),
  price: z.coerce.number().min(0).max(100_000_000),
  original_price: optionalNullableNumber(),
  monthly_saving: optionalNullableNumber(),
  billing_type: optionalNullableString(30),
  promo_label: optionalNullableString(50),
  installation_fee: optionalNullableNumber(),
  installation_free: z.preprocess(
    (value) => value === "true" || value === true || value === "on",
    z.boolean(),
  ),
  bonuses: bonusSchema,
  addons: addonSchema,
  tax_included: optionalNullableBoolean(),
  promo_valid_until: optionalNullableDate(),
  description: optionalNullableString(1000),
});

export const productUpdateSchema = productSchema.extend({
  id: z.string().uuid(),
  is_active: z.preprocess(
    (value) => value === "true" || value === true || value === "on",
    z.boolean(),
  ),
});
