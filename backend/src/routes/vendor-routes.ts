import { Router, type Request, type Response } from "express";
import { db } from "../db/index.js";
import { vendors } from "../db/schema.js";
import { eq } from "drizzle-orm";

const router: Router = Router();

// Create vendor
router.post("/", async (req: Request, res: Response) => {
  try {
    const { name, email, contactPerson, phone } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: "Name and email are required" });
    }

    const [vendor] = await db
      .insert(vendors)
      .values({
        name,
        email,
        contactPerson: contactPerson || null,
        phone: phone || null,
      })
      .returning();

    res.json(vendor);
  } catch (error) {
    console.error("Error creating vendor:", error);
    res.status(500).json({ error: "Failed to create vendor" });
  }
});

// Get all vendors
router.get("/", async (req: Request, res: Response) => {
  try {
    const allVendors = await db.select().from(vendors);
    res.json(allVendors);
  } catch (error) {
    console.error("Error fetching vendors:", error);
    res.status(500).json({ error: "Failed to fetch vendors" });
  }
});

// Get vendor by ID
router.get("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id) {
    return res.status(401).json({ error: "Proposal not found" });
  }
  try {
    const [vendor] = await db
      .select()
      .from(vendors)
      .where(eq(vendors.id, parseInt(id)));

    if (!vendor) {
      return res.status(404).json({ error: "Vendor not found" });
    }

    res.json(vendor);
  } catch (error) {
    console.error("Error fetching vendor:", error);
    res.status(500).json({ error: "Failed to fetch vendor" });
  }
});

// Update vendor
router.put("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id) {
    return res.status(401).json({ error: "Proposal not found" });
  }
  try {
    const { name, email, contactPerson, phone } = req.body;

    const [updatedVendor] = await db
      .update(vendors)
      .set({
        name,
        email,
        contactPerson,
        phone,
      })
      .where(eq(vendors.id, parseInt(id)))
      .returning();

    if (!updatedVendor) {
      return res.status(404).json({ error: "Vendor not found" });
    }

    res.json(updatedVendor);
  } catch (error) {
    console.error("Error updating vendor:", error);
    res.status(500).json({ error: "Failed to update vendor" });
  }
});

// Delete vendor
router.delete("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id) {
    return res.status(401).json({ error: "Proposal not found" });
  }
  try {
    await db.delete(vendors).where(eq(vendors.id, parseInt(id)));
    res.json({ message: "Vendor deleted successfully" });
  } catch (error) {
    console.error("Error deleting vendor:", error);
    res.status(500).json({ error: "Failed to delete vendor" });
  }
});

export default router;
