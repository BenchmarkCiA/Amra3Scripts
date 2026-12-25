import { relations, sql } from "drizzle-orm"
import {
  type AnyPgColumn, bigint, boolean, check, index, integer, jsonb, pgSequence, pgTable, text, timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core"
import type { Address, Currency, FulfillmentStatus, OrderStatus, ProductImage, ProductStatus, ProductType } from "@/types"
import { money, timestamptz } from "./columns"

const id = () => uuid().primaryKey().defaultRandom()
const createdAt = () => timestamptz().notNull().default(sql`now()`)
const updatedAt = () =>
  timestamptz().notNull().default(sql`now()`).$onUpdate(() => new Date().toISOString())

const authDate = (name: string) => timestamp(name, { withTimezone: true })

// ── Auth (Better Auth) ───────────────────────────────────────────────────────
// Property names are the ones Better Auth expects; dates use its Date objects.

export const users = pgTable("users", {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text(),
  /** "customer" | "admin". Never accepted from sign-up input; see scripts/grant-admin.ts */
  role: text().notNull().default("customer"),
  marketingConsent: boolean("marketing_consent").notNull().default(false),
  createdAt: authDate("created_at").notNull().default(sql`now()`),
  updatedAt: authDate("updated_at").notNull().default(sql`now()`),
})

export const sessions = pgTable("sessions", {
  id: text().primaryKey(),
  token: text().notNull().unique(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: authDate("expires_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: authDate("created_at").notNull().default(sql`now()`),
  updatedAt: authDate("updated_at").notNull().default(sql`now()`),
}, (t) => [index("idx_sessions_user").on(t.userId)])

export const accounts = pgTable("accounts", {
  id: text().primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: authDate("access_token_expires_at"),
  refreshTokenExpiresAt: authDate("refresh_token_expires_at"),
  scope: text(),
  password: text(),
  createdAt: authDate("created_at").notNull().default(sql`now()`),
  updatedAt: authDate("updated_at").notNull().default(sql`now()`),
}, (t) => [index("idx_accounts_user").on(t.userId)])

export const verifications = pgTable("verifications", {
  id: text().primaryKey(),
  identifier: text().notNull(),
  value: text().notNull(),
  expiresAt: authDate("expires_at").notNull(),
  createdAt: authDate("created_at").notNull().default(sql`now()`),
  updatedAt: authDate("updated_at").notNull().default(sql`now()`),
}, (t) => [index("idx_verifications_identifier").on(t.identifier)])

export const rateLimits = pgTable("rate_limits", {
  id: text().primaryKey(),
  key: text().notNull().unique(),
  count: integer().notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
})

// ── Catalog ──────────────────────────────────────────────────────────────────

export const categories = pgTable("categories", {
  id: id(),
  name: text().notNull(),
  slug: text().notNull().unique(),
  description: text(),
  image_url: text(),
  parent_id: uuid().references((): AnyPgColumn => categories.id, { onDelete: "set null" }),
  position: integer().notNull().default(0),
  is_active: boolean().notNull().default(true),
})

export const products = pgTable("products", {
  id: id(),
  type: text().$type<ProductType>().notNull(),
  printify_id: text().unique(),
  title: text().notNull(),
  description: text(),
  slug: text().notNull().unique(),
  category_id: uuid().references(() => categories.id, { onDelete: "set null" }),
  images: jsonb().$type<ProductImage[]>().notNull().default([]),
  tags: text().array().notNull().default(sql`'{}'`),
  status: text().$type<ProductStatus>().notNull().default("draft"),
  is_featured: boolean().notNull().default(false),
  seo_title: text(),
  seo_description: text(),
  /** Countries the product is sold in; NULL = everywhere */
  country_codes: jsonb().$type<string[]>(),
  allow_personalization: boolean().notNull().default(false),
  limited_time_label: text(),
  created_at: createdAt(),
  updated_at: updatedAt(),
}, (t) => [
  index("idx_products_status").on(t.status),
  index("idx_products_category").on(t.category_id),
  index("idx_products_country_codes").using("gin", t.country_codes),
  check("products_type_check", sql`${t.type} in ('printify','manual')`),
  check("products_status_check", sql`${t.status} in ('draft','active','archived')`),
])

export const product_variants = pgTable("product_variants", {
  id: id(),
  product_id: uuid().notNull().references(() => products.id, { onDelete: "cascade" }),
  printify_variant_id: text(),
  title: text().notNull(),
  sku: text(),
  price: money().notNull(),
  price_ils: money(),
  compare_at_price: money(),
  cost: money(),
  /** -1 = not tracked, 0 = sold out */
  inventory: integer().notNull().default(-1),
  options: jsonb().$type<Record<string, string>>().notNull().default({}),
  position: integer().notNull().default(0),
  is_available: boolean().notNull().default(true),
  created_at: createdAt(),
}, (t) => [
  index("idx_product_variants_product").on(t.product_id),
  uniqueIndex("uq_variants_product_printify").on(t.product_id, t.printify_variant_id),
  check("variants_inventory_check", sql`${t.inventory} >= -1`),
])

export const product_reviews = pgTable("product_reviews", {
  id: id(),
  product_id: uuid().notNull().references(() => products.id, { onDelete: "cascade" }),
  reviewer_name: text().notNull(),
  rating: integer().notNull(),
  body: text(),
  created_at: createdAt(),
}, (t) => [
  index("idx_reviews_product").on(t.product_id),
  check("reviews_rating_check", sql`${t.rating} between 1 and 5`),
])

// ── Customers & orders ───────────────────────────────────────────────────────

/** Profile of a registered user; created together with the account. */
export const customers = pgTable("customers", {
  id: text().primaryKey().references(() => users.id, { onDelete: "cascade" }),
  email: text().notNull(),
  full_name: text(),
  first_name: text(),
  last_name: text(),
  marketing_consent: boolean().notNull().default(false),
  created_at: createdAt(),
})

export const order_number_seq = pgSequence("order_number_seq", { startWith: 10001 })

export const orders = pgTable("orders", {
  id: id(),
  order_number: text().notNull().unique(),
  customer_id: text().references(() => users.id, { onDelete: "set null" }),
  customer_email: text().notNull(),
  status: text().$type<OrderStatus>().notNull().default("pending"),
  fulfillment_status: text().$type<FulfillmentStatus>().notNull().default("unfulfilled"),
  /** What the customer sees; set by the admin. NULL = "Processing" */
  customer_status: text(),
  stripe_session_id: text().unique(),
  stripe_payment_intent_id: text(),
  printify_order_id: text(),
  subtotal: money().notNull(),
  shipping_cost: money().notNull().default(0),
  tax: money().notNull().default(0),
  discount: money().notNull().default(0),
  total: money().notNull(),
  currency: text().$type<Currency>().notNull().default("USD"),
  coupon_code: text(),
  shipping_address: jsonb().$type<Partial<Address>>().notNull(),
  notes: text(),
  tracking_number: text(),
  tracking_url: text(),
  created_at: createdAt(),
  updated_at: updatedAt(),
}, (t) => [
  index("idx_orders_customer").on(t.customer_id),
  index("idx_orders_status").on(t.status),
  index("idx_orders_created").on(t.created_at.desc()),
  check("orders_status_check", sql`${t.status} in ('pending','paid','processing','shipped','delivered','cancelled','refunded')`),
  check("orders_fulfillment_check", sql`${t.fulfillment_status} in ('unfulfilled','partial','fulfilled')`),
  check("orders_customer_status_check", sql`${t.customer_status} in ('in_preparation','in_delivery','waiting_for_pickup','picked_up')`),
])

export const order_items = pgTable("order_items", {
  id: id(),
  order_id: uuid().notNull().references(() => orders.id, { onDelete: "cascade" }),
  // SET NULL: order history outlives deleted products
  product_id: uuid().references(() => products.id, { onDelete: "set null" }),
  variant_id: uuid().references(() => product_variants.id, { onDelete: "set null" }),
  product_type: text().$type<ProductType>().notNull(),
  title: text().notNull(),
  variant_title: text(),
  sku: text(),
  quantity: integer().notNull(),
  unit_price: money().notNull(),
  total_price: money().notNull(),
  image_url: text(),
  custom_text: text(),
}, (t) => [
  index("idx_order_items_order").on(t.order_id),
  index("idx_order_items_product").on(t.product_id),
  index("idx_order_items_variant").on(t.variant_id),
])

export const coupons = pgTable("coupons", {
  id: id(),
  code: text().notNull().unique(),
  type: text().$type<"percentage" | "fixed">().notNull(),
  value: money().notNull(),
  min_order_amount: money(),
  max_uses: integer(),
  uses_count: integer().notNull().default(0),
  valid_from: timestamptz().notNull().default(sql`now()`),
  valid_until: timestamptz().notNull(),
  product_ids: jsonb().$type<string[]>(),
  category_ids: jsonb().$type<string[]>(),
  is_active: boolean().notNull().default(true),
  created_at: createdAt(),
}, (t) => [check("coupons_type_check", sql`${t.type} in ('percentage','fixed')`)])

// ── Settings ─────────────────────────────────────────────────────────────────

export const country_settings = pgTable("country_settings", {
  country_code: text().primaryKey(),
  hero_image_url: text(),
  content: jsonb().$type<Record<string, string>>().notNull().default({}),
  seo: jsonb().$type<Record<string, string>>().notNull().default({}),
  updated_at: updatedAt(),
})

export const site_settings = pgTable("site_settings", {
  key: text().primaryKey(),
  value: jsonb().$type<unknown>().notNull(),
})

// ── Messages, marketing & privacy ────────────────────────────────────────────

export const contact_messages = pgTable("contact_messages", {
  id: id(),
  name: text(),
  email: text().notNull(),
  message: text().notNull(),
  customer_id: text().references(() => users.id, { onDelete: "set null" }),
  is_read: boolean().notNull().default(false),
  created_at: createdAt(),
}, (t) => [index("idx_contact_messages_created").on(t.created_at.desc())])

export const email_subscribers = pgTable("email_subscribers", {
  id: id(),
  email: text().notNull().unique(),
  status: text().$type<"active" | "unsubscribed" | "bounced">().notNull().default("active"),
  source: text(),
  subscribed_at: createdAt(),
})

/** Consent audit log. No IP addresses. */
export const consent_logs = pgTable("consent_logs", {
  id: id(),
  session_id: text(),
  region: text().notNull(),
  categories: jsonb().notNull(),
  gpc: boolean().notNull().default(false),
  policy_version: text().notNull(),
  user_agent: text(),
  created_at: createdAt(),
})

export const dsar_requests = pgTable("dsar_requests", {
  id: id(),
  request_type: text().$type<"access" | "delete" | "correct" | "opt_out">().notNull(),
  email: text().notNull(),
  details: text(),
  status: text().$type<"pending" | "in_progress" | "completed" | "rejected">().notNull().default("pending"),
  created_at: createdAt(),
  resolved_at: timestamptz(),
}, (t) => [
  check("dsar_type_check", sql`${t.request_type} in ('access','delete','correct','opt_out')`),
  check("dsar_status_check", sql`${t.status} in ('pending','in_progress','completed','rejected')`),
])

// ── Relations ────────────────────────────────────────────────────────────────

export const categoriesRelations = relations(categories, ({ many }) => ({ products: many(products) }))

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.category_id], references: [categories.id] }),
  variants: many(product_variants),
}))

export const productVariantsRelations = relations(product_variants, ({ one }) => ({
  product: one(products, { fields: [product_variants.product_id], references: [products.id] }),
}))

export const ordersRelations = relations(orders, ({ many }) => ({ order_items: many(order_items) }))

export const orderItemsRelations = relations(order_items, ({ one }) => ({
  order: one(orders, { fields: [order_items.order_id], references: [orders.id] }),
  variant: one(product_variants, { fields: [order_items.variant_id], references: [product_variants.id] }),
}))
