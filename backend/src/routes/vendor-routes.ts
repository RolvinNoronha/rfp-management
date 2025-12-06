import { Router, type Request, type Response } from "express";
import { db } from "../db/index.js";
import { vendors } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { successResponse, errorResponse } from "../utils/response.js";

const router: Router = Router();

// Create vendor
router.post("/", async (req: Request, res: Response) => {
  try {
    const { name, email, contactPerson, phone } = req.body;

    if (!name || !email) {
      return res.status(400).json(errorResponse("Name and email are required"));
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

    res.json(successResponse("Vendor created successfully", vendor));
  } catch (error) {
    console.error("Error creating vendor:", error);
    res.status(500).json(errorResponse("Failed to create vendor", error));
  }
});

// Get all vendors
router.get("/", async (req: Request, res: Response) => {
  try {
    const allVendors = await db.select().from(vendors);
    res.json(successResponse("Vendors fetched successfully", allVendors));
  } catch (error) {
    console.error("Error fetching vendors:", error);
    res.status(500).json(errorResponse("Failed to fetch vendors", error));
  }
});

// Get vendor by ID
router.get("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json(errorResponse("Vendor ID is required"));
  }
  try {
    const [vendor] = await db
      .select()
      .from(vendors)
      .where(eq(vendors.id, parseInt(id)));

    if (!vendor) {
      return res.status(404).json(errorResponse("Vendor not found"));
    }

    res.json(successResponse("Vendor fetched successfully", vendor));
  } catch (error) {
    console.error("Error fetching vendor:", error);
    res.status(500).json(errorResponse("Failed to fetch vendor", error));
  }
});

// Update vendor
router.put("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json(errorResponse("Vendor ID is required"));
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
      return res.status(404).json(errorResponse("Vendor not found"));
    }

    res.json(successResponse("Vendor updated successfully", updatedVendor));
  } catch (error) {
    console.error("Error updating vendor:", error);
    res.status(500).json(errorResponse("Failed to update vendor", error));
  }
});

// Delete vendor
router.delete("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json(errorResponse("Vendor ID is required"));
  }
  try {
    await db.delete(vendors).where(eq(vendors.id, parseInt(id)));
    res.json(successResponse("Vendor deleted successfully", null));
  } catch (error) {
    console.error("Error deleting vendor:", error);
    res.status(500).json(errorResponse("Failed to delete vendor", error));
  }
});

export default router;
