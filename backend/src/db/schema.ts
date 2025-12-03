import {
  pgTable,
  serial,
  varchar,
  text,
  decimal,
  timestamp,
  integer,
  jsonb,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const rfps = pgTable("rfps", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  budget: decimal("budget", { precision: 12, scale: 2 }),
  deliveryDeadline: timestamp("delivery_deadline"),
  paymentTerms: varchar("payment_terms", { length: 255 }),
  warranty: varchar("warranty", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  status: varchar("status", { length: 50 }).default("draft").notNull(),
});

export const rfpItems = pgTable("rfp_items", {
  id: serial("id").primaryKey(),
  rfpId: integer("rfp_id")
    .references(() => rfps.id)
    .notNull(),
  itemName: varchar("item_name", { length: 255 }).notNull(),
  quantity: integer("quantity").notNull(),
  specifications: text("specifications"),
});

export const vendors = pgTable("vendors", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  contactPerson: varchar("contact_person", { length: 255 }),
  phone: varchar("phone", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const rfpVendors = pgTable("rfp_vendors", {
  id: serial("id").primaryKey(),
  rfpId: integer("rfp_id")
    .references(() => rfps.id)
    .notNull(),
  vendorId: integer("vendor_id")
    .references(() => vendors.id)
    .notNull(),
  sentAt: timestamp("sent_at"),
  status: varchar("status", { length: 50 }).default("pending").notNull(),
});

export const proposals = pgTable("proposals", {
  id: serial("id").primaryKey(),
  rfpId: integer("rfp_id")
    .references(() => rfps.id)
    .notNull(),
  vendorId: integer("vendor_id")
    .references(() => vendors.id)
    .notNull(),
  emailContent: text("email_content").notNull(),
  parsedData: jsonb("parsed_data"),
  totalPrice: decimal("total_price", { precision: 12, scale: 2 }),
  deliveryTime: varchar("delivery_time", { length: 255 }),
  terms: text("terms"),
  aiScore: decimal("ai_score", { precision: 5, scale: 2 }),
  receivedAt: timestamp("received_at").defaultNow().notNull(),
});

// Relations
export const rfpsRelations = relations(rfps, ({ many }) => ({
  items: many(rfpItems),
  rfpVendors: many(rfpVendors),
  proposals: many(proposals),
}));

export const rfpItemsRelations = relations(rfpItems, ({ one }) => ({
  rfp: one(rfps, {
    fields: [rfpItems.rfpId],
    references: [rfps.id],
  }),
}));

export const vendorsRelations = relations(vendors, ({ many }) => ({
  rfpVendors: many(rfpVendors),
  proposals: many(proposals),
}));

export const rfpVendorsRelations = relations(rfpVendors, ({ one }) => ({
  rfp: one(rfps, {
    fields: [rfpVendors.rfpId],
    references: [rfps.id],
  }),
  vendor: one(vendors, {
    fields: [rfpVendors.vendorId],
    references: [vendors.id],
  }),
}));

export const proposalsRelations = relations(proposals, ({ one }) => ({
  rfp: one(rfps, {
    fields: [proposals.rfpId],
    references: [rfps.id],
  }),
  vendor: one(vendors, {
    fields: [proposals.vendorId],
    references: [vendors.id],
  }),
}));
