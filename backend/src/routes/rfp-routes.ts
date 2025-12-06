import { Router, type Request, type Response } from "express";
import { db } from "../db/index.js";
import {
  rfps,
  rfpItems,
  rfpVendors,
  vendors,
  proposals,
} from "../db/schema.js";
import { and, eq } from "drizzle-orm";
import {
  parseRFPFromNaturalLanguage,
  compareProposals,
} from "../services/ai-service.js";
import { sendRFPEmail } from "../services/email-service.js";
import { successResponse, errorResponse } from "../utils/response.js";

const router: Router = Router();

// Create RFP from natural language
router.post("/create", async (req: Request, res: Response) => {
  try {
    const { naturalLanguageInput } = req.body;

    if (!naturalLanguageInput) {
      return res
        .status(400)
        .json(errorResponse("Natural language input is required"));
    }

    // Parse with AI
    const parsed = await parseRFPFromNaturalLanguage(naturalLanguageInput);
    console.log(parsed);

    // Create RFP
    const [rfp] = await db
      .insert(rfps)
      .values({
        title: parsed.title,
        description: parsed.description,
        budget: parsed.budget?.toString(),
        deliveryDeadline: parsed.deliveryDeadline
          ? new Date(parsed.deliveryDeadline)
          : null,
        paymentTerms: parsed.paymentTerms || null,
        warranty: parsed.warranty || null,
        status: "draft",
      })
      .returning();

    if (!rfp) {
      return res.status(500).json(errorResponse("Failed to create RFP"));
    }

    // Create RFP items
    if (parsed.items && parsed.items.length > 0) {
      await db.insert(rfpItems).values(
        parsed.items.map((item) => ({
          rfpId: rfp.id,
          itemName: item.itemName,
          quantity: item.quantity,
          specifications: item.specifications,
        }))
      );
    }

    // Fetch complete RFP with items
    const items = await db
      .select()
      .from(rfpItems)
      .where(eq(rfpItems.rfpId, rfp.id));

    res.json(successResponse("RFP created successfully", { rfp, items }));
  } catch (error) {
    console.error("Error creating RFP:", error);
    res.status(500).json(errorResponse("Failed to create RFP", error));
  }
});

// Get all RFPs
router.get("/", async (req: Request, res: Response) => {
  try {
    const allRfps = await db.select().from(rfps);
    res.json(successResponse("RFPs fetched successfully", allRfps));
  } catch (error) {
    console.error("Error fetching RFPs:", error);
    res.status(500).json(errorResponse("Failed to fetch RFPs", error));
  }
});

// Get RFP by ID with items
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const [rfp] = await db
      .select()
      .from(rfps)
      .where(eq(rfps.id, parseInt(id!)));

    if (!rfp) {
      return res.status(404).json(errorResponse("RFP not found"));
    }

    const items = await db
      .select()
      .from(rfpItems)
      .where(eq(rfpItems.rfpId, parseInt(id!)));

    res.json(successResponse("RFP fetched successfully", { rfp, items }));
  } catch (error) {
    console.error("Error fetching RFP:", error);
    res.status(500).json(errorResponse("Failed to fetch RFP", error));
  }
});

// Send RFP to vendors
router.post("/:id/send", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { vendorIds } = req.body;

    if (!vendorIds || !Array.isArray(vendorIds) || vendorIds.length === 0) {
      return res
        .status(400)
        .json(errorResponse("Vendor IDs array is required"));
    }

    // Get RFP details
    const [rfp] = await db
      .select()
      .from(rfps)
      .where(eq(rfps.id, parseInt(id!)));
    if (!rfp) {
      return res.status(404).json(errorResponse("RFP not found"));
    }

    const items = await db
      .select()
      .from(rfpItems)
      .where(eq(rfpItems.rfpId, parseInt(id!)));

    // Send to each vendor
    for (const vendorId of vendorIds) {
      const [vendor] = await db
        .select()
        .from(vendors)
        .where(eq(vendors.id, vendorId));

      if (vendor) {
        // Send email
        await sendRFPEmail(
          vendor.email,
          vendor.name,
          {
            rfpTitle: rfp.title,
            description: rfp.description,
            budget: rfp.budget ?? "",
            deliveryDeadline: rfp.deliveryDeadline?.toISOString() ?? "",
            paymentTerms: rfp.paymentTerms ?? "",
            warranty: rfp.warranty ?? "",
            items: items.map((item) => ({
              itemName: item.itemName,
              quantity: item.quantity,
              specifications: item.specifications || "",
            })),
          },
          rfp.id
        );

        // Record that RFP was sent to vendor
        await db.insert(rfpVendors).values({
          rfpId: rfp.id,
          vendorId: vendor.id,
          sentAt: new Date(),
          status: "sent",
        });
      }
    }

    // Update RFP status
    await db
      .update(rfps)
      .set({ status: "sent" })
      .where(eq(rfps.id, parseInt(id!)));

    res.json(
      successResponse("RFP sent successfully to selected vendors", null)
    );
  } catch (error) {
    console.error("Error sending RFP:", error);
    res.status(500).json(errorResponse("Failed to send RFP", error));
  }
});

// Get proposals for RFP
router.get("/:id/proposals", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const rfpProposals = await db
      .select({
        proposal: proposals,
        vendor: vendors,
      })
      .from(proposals)
      .innerJoin(vendors, eq(proposals.vendorId, vendors.id))
      .where(eq(proposals.rfpId, parseInt(id!)));

    res.json(successResponse("Proposals fetched successfully", rfpProposals));
  } catch (error) {
    console.error("Error fetching proposals:", error);
    res.status(500).json(errorResponse("Failed to fetch proposals", error));
  }
});

// Get AI comparison for RFP proposals
router.get("/:id/comparison", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Get RFP with items
    const [rfp] = await db
      .select()
      .from(rfps)
      .where(eq(rfps.id, parseInt(id!)));
    if (!rfp) {
      return res.status(404).json(errorResponse("RFP not found"));
    }

    const items = await db
      .select()
      .from(rfpItems)
      .where(eq(rfpItems.rfpId, parseInt(id!)));

    // Get all proposals with vendor info
    const rfpProposals = await db
      .select({
        proposal: proposals,
        vendor: vendors,
      })
      .from(proposals)
      .innerJoin(vendors, eq(proposals.vendorId, vendors.id))
      .where(eq(proposals.rfpId, parseInt(id!)));

    if (rfpProposals.length === 0) {
      return res
        .status(404)
        .json(errorResponse("No proposals found for this RFP"));
    }

    // Get AI comparison
    const comparison = await compareProposals({ rfp, items }, rfpProposals);

    // Update AI scores in database
    for (const score of comparison.scores) {
      await db
        .update(proposals)
        .set({ aiScore: score.score.toString() })
        .where(
          and(
            eq(proposals.vendorId, score.vendorId),
            eq(proposals.rfpId, parseInt(id!))
          )
        );
    }

    res.json(
      successResponse("Comparison generated successfully", {
        ...comparison,
        proposals: rfpProposals,
      })
    );
  } catch (error) {
    console.error("Error comparing proposals:", error);
    res.status(500).json(errorResponse("Failed to compare proposals", error));
  }
});

export default router;
