import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, decimal, boolean, integer, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum('user_role', ['admin', 'staff', 'researcher', 'visitor']);

// Tables
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password_hash: text("password_hash").notNull(),
  email: text("email").notNull().unique(),
  role: userRoleEnum("role").notNull().default('visitor'),
  created_at: timestamp("created_at").notNull().default(sql`now()`),
});

export const museums = pgTable("museums", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  created_at: timestamp("created_at").notNull().default(sql`now()`),
});

export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  description: text("description"),
  created_at: timestamp("created_at").notNull().default(sql`now()`),
});

export const exhibits = pgTable("exhibits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  long_description: text("long_description"),
  category_id: varchar("category_id").notNull().references(() => categories.id, { onDelete: 'cascade' }),
  museum_id: varchar("museum_id").notNull().references(() => museums.id, { onDelete: 'cascade' }),
  created_at: timestamp("created_at").notNull().default(sql`now()`),
});

export const items = pgTable("items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  exhibit_id: varchar("exhibit_id").notNull().references(() => exhibits.id, { onDelete: 'cascade' }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  artist: text("artist"),
  audio_url: text("audio_url"),
  created_at: timestamp("created_at").notNull().default(sql`now()`),
});

export const itemImages = pgTable("item_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  item_id: varchar("item_id").notNull().references(() => items.id, { onDelete: 'cascade' }),
  url: text("url").notNull(),
  is_featured: boolean("is_featured").notNull().default(false),
  created_at: timestamp("created_at").notNull().default(sql`now()`),
});

export const announcements = pgTable("announcements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  published_at: timestamp("published_at").notNull().default(sql`now()`),
});

export const exhibitImages = pgTable("exhibit_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  exhibit_id: varchar("exhibit_id").notNull().references(() => exhibits.id, { onDelete: 'cascade' }),
  url: text("url").notNull(),
  is_featured: boolean("is_featured").notNull().default(false),
  created_at: timestamp("created_at").notNull().default(sql`now()`),
});

export const announcementImages = pgTable("announcement_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  announcement_id: varchar("announcement_id").notNull().references(() => announcements.id, { onDelete: 'cascade' }),
  url: text("url").notNull(),
  created_at: timestamp("created_at").notNull().default(sql`now()`),
});

export const schedules = pgTable("schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  start_time: timestamp("start_time").notNull(),
  end_time: timestamp("end_time").notNull(),
  location: text("location").notNull(),
  created_at: timestamp("created_at").notNull().default(sql`now()`),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  // Users don't have direct relations in this schema
}));

export const museumsRelations = relations(museums, ({ many }) => ({
  exhibits: many(exhibits),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  exhibits: many(exhibits),
}));

export const exhibitsRelations = relations(exhibits, ({ one, many }) => ({
  museum: one(museums, {
    fields: [exhibits.museum_id],
    references: [museums.id],
  }),
  category: one(categories, {
    fields: [exhibits.category_id],
    references: [categories.id],
  }),
  items: many(items),
  images: many(exhibitImages),
}));

export const itemsRelations = relations(items, ({ one, many }) => ({
  exhibit: one(exhibits, {
    fields: [items.exhibit_id],
    references: [exhibits.id],
  }),
  images: many(itemImages),
}));

export const itemImagesRelations = relations(itemImages, ({ one }) => ({
  item: one(items, {
    fields: [itemImages.item_id],
    references: [items.id],
  }),
}));

export const announcementsRelations = relations(announcements, ({ many }) => ({
  images: many(announcementImages),
}));

export const exhibitImagesRelations = relations(exhibitImages, ({ one }) => ({
  exhibit: one(exhibits, {
    fields: [exhibitImages.exhibit_id],
    references: [exhibits.id],
  }),
}));

export const announcementImagesRelations = relations(announcementImages, ({ one }) => ({
  announcement: one(announcements, {
    fields: [announcementImages.announcement_id],
    references: [announcements.id],
  }),
}));

// Schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  created_at: true,
}).extend({
  password: z.string().min(6),
});

export const selectUserSchema = createSelectSchema(users);

export const insertMuseumSchema = createInsertSchema(museums).omit({
  id: true,
  created_at: true,
});

export const selectMuseumSchema = createSelectSchema(museums);

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
  created_at: true,
});

export const selectCategorySchema = createSelectSchema(categories);

export const insertExhibitSchema = createInsertSchema(exhibits).omit({
  id: true,
  created_at: true,
});

export const selectExhibitSchema = createSelectSchema(exhibits);

export const insertItemSchema = createInsertSchema(items).omit({
  id: true,
  created_at: true,
}).extend({
  street_view_lat: z.coerce.number().optional(),
  street_view_lng: z.coerce.number().optional(),
});

export const selectItemSchema = createSelectSchema(items);

export const insertItemImageSchema = createInsertSchema(itemImages).omit({
  id: true,
  created_at: true,
});

export const selectItemImageSchema = createSelectSchema(itemImages);

export const insertExhibitImageSchema = createInsertSchema(exhibitImages).omit({
  id: true,
  created_at: true,
});

export const selectExhibitImageSchema = createSelectSchema(exhibitImages);

export const insertAnnouncementSchema = createInsertSchema(announcements).omit({
  id: true,
}).extend({
  published_at: z.coerce.date(),
});

export const selectAnnouncementSchema = createSelectSchema(announcements);

export const insertAnnouncementImageSchema = createInsertSchema(announcementImages).omit({
  id: true,
  created_at: true,
});

export const selectAnnouncementImageSchema = createSelectSchema(announcementImages);

export const insertScheduleSchema = createInsertSchema(schedules).omit({
  id: true,
  created_at: true,
});

export const selectScheduleSchema = createSelectSchema(schedules);

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertMuseum = z.infer<typeof insertMuseumSchema>;
export type Museum = typeof museums.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof categories.$inferSelect;
export type InsertExhibit = z.infer<typeof insertExhibitSchema>;
export type Exhibit = typeof exhibits.$inferSelect;
export type InsertItem = z.infer<typeof insertItemSchema>;
export type Item = typeof items.$inferSelect;
export type InsertItemImage = z.infer<typeof insertItemImageSchema>;
export type ItemImage = typeof itemImages.$inferSelect;
export type InsertExhibitImage = z.infer<typeof insertExhibitImageSchema>;
export type ExhibitImage = typeof exhibitImages.$inferSelect;
export type InsertAnnouncement = z.infer<typeof insertAnnouncementSchema>;
export type Announcement = typeof announcements.$inferSelect;
export type InsertAnnouncementImage = z.infer<typeof insertAnnouncementImageSchema>;
export type AnnouncementImage = typeof announcementImages.$inferSelect;
export type InsertSchedule = z.infer<typeof insertScheduleSchema>;
export type Schedule = typeof schedules.$inferSelect;

// Extended types with relations
export type MuseumWithExhibits = Museum & {
  exhibits: Exhibit[];
};

export type ExhibitWithItems = Exhibit & {
  museum: Museum;
  category?: Category;
  items: (Item & { images: ItemImage[] })[];
  images: ExhibitImage[];
};

export type ExhibitWithImages = Exhibit & {
  images: ExhibitImage[];
  category?: Category;
};

export type AnnouncementWithImages = Announcement & {
  images: AnnouncementImage[];
};
