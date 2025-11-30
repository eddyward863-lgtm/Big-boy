import { db } from "../../db";
import { categories, type Category, type InsertCategory } from "../../../shared/schema";

export const categoryMethods = {
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.name);
  },

  async createCategory(category: InsertCategory): Promise<Category> {
    const [created] = await db.insert(categories).values(category).returning();
    return created;
  }
};
