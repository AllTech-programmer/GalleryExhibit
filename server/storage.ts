import { 
  users, museums, exhibits, items, itemImages, exhibitImages, announcements, announcementImages, schedules, categories,
  type User, type InsertUser, type Museum, type InsertMuseum, 
  type Exhibit, type InsertExhibit, type ExhibitImage, type InsertExhibitImage, type ExhibitWithImages,
  type Item, type InsertItem, type ItemImage, type InsertItemImage, 
  type Announcement, type InsertAnnouncement, type AnnouncementImage, type InsertAnnouncementImage, 
  type Schedule, type InsertSchedule, type Category, type InsertCategory,
  type MuseumWithExhibits, type ExhibitWithItems, type AnnouncementWithImages
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Museum operations
  getMuseums(): Promise<MuseumWithExhibits[]>;
  getMuseum(id: string): Promise<MuseumWithExhibits | undefined>;
  createMuseum(museum: InsertMuseum): Promise<Museum>;
  updateMuseum(id: string, museum: Partial<InsertMuseum>): Promise<Museum | undefined>;
  deleteMuseum(id: string): Promise<boolean>;

  // Exhibit operations
  getExhibits(): Promise<ExhibitWithImages[]>;
  getExhibit(id: string): Promise<ExhibitWithItems | undefined>;
  getExhibitsByMuseum(museumId: string): Promise<Exhibit[]>;
  createExhibit(exhibit: InsertExhibit): Promise<Exhibit>;
  updateExhibit(id: string, exhibit: Partial<InsertExhibit>): Promise<Exhibit | undefined>;
  deleteExhibit(id: string): Promise<boolean>;

  // Item operations
  getItems(exhibitId: string): Promise<Item[]>;
  createItem(item: InsertItem): Promise<Item>;
  updateItem(id: string, item: Partial<InsertItem>): Promise<Item | undefined>;
  deleteItem(id: string): Promise<boolean>;

  // Item Image operations
  getItemImages(itemId: string): Promise<ItemImage[]>;
  createItemImage(image: InsertItemImage): Promise<ItemImage>;
  deleteItemImage(id: string): Promise<boolean>;

  // Exhibit Image operations
  createExhibitImage(image: InsertExhibitImage): Promise<ExhibitImage>;
  deleteExhibitImage(id: string): Promise<boolean>;

  // Announcement operations
  getAnnouncements(): Promise<AnnouncementWithImages[]>;
  getAnnouncement(id: string): Promise<AnnouncementWithImages | undefined>;
  createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement>;
  updateAnnouncement(id: string, announcement: Partial<InsertAnnouncement>): Promise<Announcement | undefined>;
  deleteAnnouncement(id: string): Promise<boolean>;

  // Announcement Image operations
  createAnnouncementImage(image: InsertAnnouncementImage): Promise<AnnouncementImage>;
  deleteAnnouncementImage(id: string): Promise<boolean>;

  // Schedule operations
  getSchedules(): Promise<Schedule[]>;
  createSchedule(schedule: InsertSchedule): Promise<Schedule>;
  updateSchedule(id: string, schedule: Partial<InsertSchedule>): Promise<Schedule | undefined>;
  deleteSchedule(id: string): Promise<boolean>;

  // Category operations
  getCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Museum operations
  async getMuseums(): Promise<MuseumWithExhibits[]> {
    return await db.query.museums.findMany({
      with: {
        exhibits: true,
      },
    });
  }

  async getMuseum(id: string): Promise<MuseumWithExhibits | undefined> {
    return await db.query.museums.findFirst({
      where: eq(museums.id, id),
      with: {
        exhibits: true,
      },
    });
  }

  async createMuseum(museum: InsertMuseum): Promise<Museum> {
    const [newMuseum] = await db.insert(museums).values(museum).returning();
    return newMuseum;
  }

  async updateMuseum(id: string, museum: Partial<InsertMuseum>): Promise<Museum | undefined> {
    const [updated] = await db.update(museums).set(museum).where(eq(museums.id, id)).returning();
    return updated || undefined;
  }

  async deleteMuseum(id: string): Promise<boolean> {
    const result = await db.delete(museums).where(eq(museums.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Exhibit operations
  async getExhibits(): Promise<ExhibitWithImages[]> {
    return await db.query.exhibits.findMany({
      with: {
        images: true,
        category: true,
      },
      orderBy: desc(exhibits.created_at),
    });
  }

  async getExhibit(id: string): Promise<ExhibitWithItems | undefined> {
    return await db.query.exhibits.findFirst({
      where: eq(exhibits.id, id),
      with: {
        museum: true,
        category: true,
        items: {
          with: {
            images: true,
          },
        },
        images: true,
      },
    });
  }

  async getExhibitsByMuseum(museumId: string): Promise<Exhibit[]> {
    return await db.select().from(exhibits).where(eq(exhibits.museum_id, museumId));
  }

  async createExhibit(exhibit: InsertExhibit): Promise<Exhibit> {
    const [newExhibit] = await db.insert(exhibits).values(exhibit).returning();
    return newExhibit;
  }

  async updateExhibit(id: string, exhibit: Partial<InsertExhibit>): Promise<Exhibit | undefined> {
    const [updated] = await db.update(exhibits).set(exhibit).where(eq(exhibits.id, id)).returning();
    return updated || undefined;
  }

  async deleteExhibit(id: string): Promise<boolean> {
    const result = await db.delete(exhibits).where(eq(exhibits.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Item operations
  async getItems(exhibitId: string): Promise<Item[]> {
    return await db.select().from(items).where(eq(items.exhibit_id, exhibitId));
  }

  async createItem(item: InsertItem): Promise<Item> {
    const [newItem] = await db.insert(items).values(item).returning();
    return newItem;
  }

  async updateItem(id: string, item: Partial<InsertItem>): Promise<Item | undefined> {
    const [updated] = await db.update(items).set(item).where(eq(items.id, id)).returning();
    return updated || undefined;
  }

  async deleteItem(id: string): Promise<boolean> {
    const result = await db.delete(items).where(eq(items.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Item Image operations
  async getItemImages(itemId: string): Promise<ItemImage[]> {
    return await db.select().from(itemImages).where(eq(itemImages.item_id, itemId));
  }

  async createItemImage(image: InsertItemImage): Promise<ItemImage> {
    const [newImage] = await db.insert(itemImages).values(image).returning();
    return newImage;
  }

  async deleteItemImage(id: string): Promise<boolean> {
    const result = await db.delete(itemImages).where(eq(itemImages.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Exhibit Image operations
  async createExhibitImage(image: InsertExhibitImage): Promise<ExhibitImage> {
    const [newImage] = await db.insert(exhibitImages).values(image).returning();
    return newImage;
  }

  async deleteExhibitImage(id: string): Promise<boolean> {
    const result = await db.delete(exhibitImages).where(eq(exhibitImages.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Announcement operations
  async getAnnouncements(): Promise<AnnouncementWithImages[]> {
    return await db.query.announcements.findMany({
      with: {
        images: true,
      },
      orderBy: desc(announcements.published_at),
    });
  }

  async getAnnouncement(id: string): Promise<AnnouncementWithImages | undefined> {
    return await db.query.announcements.findFirst({
      where: eq(announcements.id, id),
      with: {
        images: true,
      },
    });
  }

  async createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement> {
    const [newAnnouncement] = await db.insert(announcements).values(announcement).returning();
    return newAnnouncement;
  }

  async updateAnnouncement(id: string, announcement: Partial<InsertAnnouncement>): Promise<Announcement | undefined> {
    const [updated] = await db.update(announcements).set(announcement).where(eq(announcements.id, id)).returning();
    return updated || undefined;
  }

  async deleteAnnouncement(id: string): Promise<boolean> {
    const result = await db.delete(announcements).where(eq(announcements.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Announcement Image operations
  async createAnnouncementImage(image: InsertAnnouncementImage): Promise<AnnouncementImage> {
    const [newImage] = await db.insert(announcementImages).values(image).returning();
    return newImage;
  }

  async deleteAnnouncementImage(id: string): Promise<boolean> {
    const result = await db.delete(announcementImages).where(eq(announcementImages.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Schedule operations
  async getSchedules(): Promise<Schedule[]> {
    return await db.select().from(schedules).orderBy(schedules.start_time);
  }

  async createSchedule(schedule: InsertSchedule): Promise<Schedule> {
    const [newSchedule] = await db.insert(schedules).values(schedule).returning();
    return newSchedule;
  }

  async updateSchedule(id: string, schedule: Partial<InsertSchedule>): Promise<Schedule | undefined> {
    const [updated] = await db.update(schedules).set(schedule).where(eq(schedules.id, id)).returning();
    return updated || undefined;
  }

  async deleteSchedule(id: string): Promise<boolean> {
    const result = await db.delete(schedules).where(eq(schedules.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.name);
  }

  async getCategory(id: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category || undefined;
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  async updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined> {
    const [updated] = await db.update(categories).set(category).where(eq(categories.id, id)).returning();
    return updated || undefined;
  }

  async deleteCategory(id: string): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id));
    return (result.rowCount || 0) > 0;
  }
}

export const storage = new DatabaseStorage();
