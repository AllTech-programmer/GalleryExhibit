import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { 
  authenticateToken, 
  requireAdmin, 
  requireStaff, 
  generateToken, 
  hashPassword, 
  verifyPassword,
  type AuthRequest 
} from "./middleware/auth";
import {
  insertUserSchema,
  insertMuseumSchema,
  insertExhibitSchema,
  insertItemSchema,
  insertItemImageSchema,
  insertExhibitImageSchema,
  insertAnnouncementSchema,
  insertAnnouncementImageSchema,
  insertScheduleSchema,
  insertCategorySchema
} from "@shared/schema";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
  }),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve uploaded files
  app.use('/uploads', express.static(uploadDir));

  // Authentication routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const hashedPassword = await hashPassword(userData.password);
      
      const user = await storage.createUser({
        ...userData,
        password_hash: hashedPassword,
      });

      const token = generateToken(user);
      res.json({ user: { ...user, password_hash: undefined }, token });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password required' });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const validPassword = await verifyPassword(password, user.password_hash);
      if (!validPassword) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = generateToken(user);
      res.json({ user: { ...user, password_hash: undefined }, token });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/auth/me', authenticateToken, (req: AuthRequest, res) => {
    res.json({ user: { ...req.user, password_hash: undefined } });
  });

  // Image upload route
  app.post('/api/upload', authenticateToken, requireStaff, upload.single('image'), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    res.json({ url: imageUrl });
  });

  // Public routes
  app.get('/api/museums', async (req, res) => {
    try {
      const museums = await storage.getMuseums();
      res.json(museums);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/exhibits', async (req, res) => {
    try {
      const exhibits = await storage.getExhibits();
      res.json(exhibits);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/exhibits/:id', async (req, res) => {
    try {
      const exhibit = await storage.getExhibit(req.params.id);
      if (!exhibit) {
        return res.status(404).json({ message: 'Exhibit not found' });
      }
      res.json(exhibit);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/announcements', async (req, res) => {
    try {
      const announcements = await storage.getAnnouncements();
      res.json(announcements);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/schedules', async (req, res) => {
    try {
      const schedules = await storage.getSchedules();
      res.json(schedules);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin/Staff routes - Museums
  app.post('/api/museums', authenticateToken, requireStaff, async (req, res) => {
    try {
      const museumData = insertMuseumSchema.parse(req.body);
      const museum = await storage.createMuseum(museumData);
      res.status(201).json(museum);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put('/api/museums/:id', authenticateToken, requireStaff, async (req, res) => {
    try {
      const museumData = insertMuseumSchema.partial().parse(req.body);
      const museum = await storage.updateMuseum(req.params.id, museumData);
      if (!museum) {
        return res.status(404).json({ message: 'Museum not found' });
      }
      res.json(museum);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete('/api/museums/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteMuseum(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Museum not found' });
      }
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin/Staff routes - Exhibits
  app.post('/api/exhibits', authenticateToken, requireStaff, async (req, res) => {
    try {
      console.log('POST /api/exhibits - Request body:', req.body);
      const exhibitData = insertExhibitSchema.parse(req.body);
      console.log('POST /api/exhibits - Parsed data:', exhibitData);
      const exhibit = await storage.createExhibit(exhibitData);
      console.log('POST /api/exhibits - Created exhibit:', exhibit);
      res.status(201).json(exhibit);
    } catch (error: any) {
      console.error('POST /api/exhibits - Error:', error);
      res.status(400).json({ message: error.message });
    }
  });

  app.put('/api/exhibits/:id', authenticateToken, requireStaff, async (req, res) => {
    try {
      const exhibitData = insertExhibitSchema.partial().parse(req.body);
      const exhibit = await storage.updateExhibit(req.params.id, exhibitData);
      if (!exhibit) {
        return res.status(404).json({ message: 'Exhibit not found' });
      }
      res.json(exhibit);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete('/api/exhibits/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteExhibit(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Exhibit not found' });
      }
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin/Staff routes - Items
  app.post('/api/items', authenticateToken, requireStaff, async (req, res) => {
    try {
      const itemData = insertItemSchema.parse(req.body);
      const item = await storage.createItem(itemData);
      res.status(201).json(item);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put('/api/items/:id', authenticateToken, requireStaff, async (req, res) => {
    try {
      const itemData = insertItemSchema.partial().parse(req.body);
      const item = await storage.updateItem(req.params.id, itemData);
      if (!item) {
        return res.status(404).json({ message: 'Item not found' });
      }
      res.json(item);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete('/api/items/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteItem(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Item not found' });
      }
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin/Staff routes - Item Images
  app.post('/api/item-images', authenticateToken, requireStaff, async (req, res) => {
    try {
      const imageData = insertItemImageSchema.parse(req.body);
      const image = await storage.createItemImage(imageData);
      res.status(201).json(image);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete('/api/item-images/:id', authenticateToken, requireStaff, async (req, res) => {
    try {
      const deleted = await storage.deleteItemImage(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Image not found' });
      }
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin/Staff routes - Exhibit Images
  app.post('/api/exhibit-images', authenticateToken, requireStaff, async (req, res) => {
    try {
      const imageData = insertExhibitImageSchema.parse(req.body);
      const image = await storage.createExhibitImage(imageData);
      res.status(201).json(image);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete('/api/exhibit-images/:id', authenticateToken, requireStaff, async (req, res) => {
    try {
      const deleted = await storage.deleteExhibitImage(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Image not found' });
      }
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin/Staff routes - Announcements
  app.post('/api/announcements', authenticateToken, requireStaff, async (req, res) => {
    try {
      const announcementData = insertAnnouncementSchema.parse(req.body);
      const announcement = await storage.createAnnouncement(announcementData);
      res.status(201).json(announcement);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put('/api/announcements/:id', authenticateToken, requireStaff, async (req, res) => {
    try {
      const announcementData = insertAnnouncementSchema.partial().parse(req.body);
      const announcement = await storage.updateAnnouncement(req.params.id, announcementData);
      if (!announcement) {
        return res.status(404).json({ message: 'Announcement not found' });
      }
      res.json(announcement);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete('/api/announcements/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteAnnouncement(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Announcement not found' });
      }
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin/Staff routes - Announcement Images
  app.post('/api/announcement-images', authenticateToken, requireStaff, async (req, res) => {
    try {
      const imageData = insertAnnouncementImageSchema.parse(req.body);
      const image = await storage.createAnnouncementImage(imageData);
      res.status(201).json(image);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete('/api/announcement-images/:id', authenticateToken, requireStaff, async (req, res) => {
    try {
      const deleted = await storage.deleteAnnouncementImage(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Image not found' });
      }
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin/Staff routes - Schedules
  app.post('/api/schedules', authenticateToken, requireStaff, async (req, res) => {
    try {
      const scheduleData = insertScheduleSchema.parse(req.body);
      const schedule = await storage.createSchedule(scheduleData);
      res.status(201).json(schedule);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put('/api/schedules/:id', authenticateToken, requireStaff, async (req, res) => {
    try {
      const scheduleData = insertScheduleSchema.partial().parse(req.body);
      const schedule = await storage.updateSchedule(req.params.id, scheduleData);
      if (!schedule) {
        return res.status(404).json({ message: 'Schedule not found' });
      }
      res.json(schedule);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete('/api/schedules/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteSchedule(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Schedule not found' });
      }
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Category routes
  app.get('/api/categories', async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/categories/:id', async (req, res) => {
    try {
      const category = await storage.getCategory(req.params.id);
      if (!category) {
        return res.status(404).json({ message: 'Category not found' });
      }
      res.json(category);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/categories', authenticateToken, requireStaff, async (req, res) => {
    try {
      const categoryData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(categoryData);
      res.status(201).json(category);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put('/api/categories/:id', authenticateToken, requireStaff, async (req, res) => {
    try {
      const categoryData = insertCategorySchema.partial().parse(req.body);
      const category = await storage.updateCategory(req.params.id, categoryData);
      if (!category) {
        return res.status(404).json({ message: 'Category not found' });
      }
      res.json(category);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete('/api/categories/:id', authenticateToken, requireStaff, async (req, res) => {
    try {
      const success = await storage.deleteCategory(req.params.id);
      if (!success) {
        return res.status(404).json({ message: 'Category not found' });
      }
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
