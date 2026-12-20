export type Role = "sales" | "leader";

export type LeadStatus =
  | "baru"
  | "dihubungi"
  | "tertarik"
  | "proses"
  | "berhasil"
  | "tidak_jadi";

export type Profile = {
  id: string;
  full_name: string;
  role: Role;
  slug: string | null;
  whatsapp: string | null;
  active: boolean;
  created_at: string;
};

export type ProductCategory = "FTTH" | "FWA" | "COMBO";

export type ProductAddon = {
  description: string;
};

export type Product = {
  id: string;
  name: string;
  category: ProductCategory;
  speed_mbps: number;
  price: number;
  original_price: number | null;
  monthly_saving: number | null;
  billing_type: string | null;
  promo_label: string | null;
  installation_fee: number | null;
  installation_free: boolean;
  bonuses: string[];
  addons: ProductAddon[];
  tax_included: boolean | null;
  promo_valid_until: string | null;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Lead = {
  id: string;
  sales_id: string;
  name: string;
  nik: string;
  birth_date: string;
  email: string;
  phone: string;
  phone_secondary: string | null;
  address: string;
  package_id: string | null;
  status: LeadStatus;
  consent: boolean;
  created_at: string;
  updated_at: string;
};

export type LeadWithRelations = Lead & {
  sales: Pick<Profile, "id" | "full_name" | "slug" | "whatsapp"> | null;
  package: Pick<
    Product,
    "id" | "name" | "speed_mbps" | "price" | "category" | "billing_type"
  > | null;
};

export type LeadEvent = {
  id: string;
  lead_id: string;
  actor_id: string;
  from_status: string | null;
  to_status: string;
  note: string | null;
  created_at: string;
  actor: Pick<Profile, "id" | "full_name"> | null;
};

export type PublicSales = {
  id: string;
  full_name: string;
  slug: string;
  whatsapp: string;
};
