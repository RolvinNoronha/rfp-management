import { type Request, type Response } from "express";
import { Router } from "express";
import { db } from "../db/index.js";
import { proposals, rfps, rfpItems, vendors } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { parseProposalEmail } from "../services/ai-service.js";

const router: Router = Router();

// Webhook to receive vendor proposal emails
router.post("/webhook/email", async (req: Request, res: Response) => {
  try {
    const { from, subject, text, html } = req.body;

    // Extract RFP ID from subject (format: "Re: Request for Proposal: ... (RFP-123)")
    const rfpIdMatch = subject?.match(/RFP-(\d+)/);
    if (!rfpIdMatch) {
      return res
        .status(400)
        .json({ error: "Could not extract RFP ID from email subject" });
    }

    const rfpId = parseInt(rfpIdMatch[1]);

    // Find vendor by email
    const [vendor] = await db
      .select()
      .from(vendors)
      .where(eq(vendors.email, from));
    if (!vendor) {
      return res.status(404).json({ error: "Vendor not found" });
    }

    // Get RFP context for AI parsing
    const [rfp] = await db.select().from(rfps).where(eq(rfps.id, rfpId));
    const items = await db
      .select()
      .from(rfpItems)
      .where(eq(rfpItems.rfpId, rfpId));

    const rfpContext = JSON.stringify({ rfp, items });
    const emailContent = text || html || "";

    // Parse proposal with AI
    const parsed = await parseProposalEmail(emailContent, rfpContext);

    // Store proposal
    const [proposal] = await db
      .insert(proposals)
      .values({
        rfpId,
        vendorId: vendor.id,
        emailContent,
        parsedData: parsed,
        totalPrice: parsed.totalPrice?.toString() || null,
        deliveryTime: parsed.deliveryTime || null,
        terms: parsed.terms || null,
      })
      .returning();

    res.json({ message: "Proposal received and parsed", proposal });
  } catch (error) {
    console.error("Error processing proposal webhook:", error);
    res.status(500).json({ error: "Failed to process proposal" });
  }
});

// Manually submit a proposal (for testing without email)
router.post("/manual", async (req: Request, res: Response) => {
  try {
    const { rfpId, vendorId, emailContent } = req.body;

    if (!rfpId || !vendorId || !emailContent) {
      return res
        .status(400)
        .json({ error: "RFP ID, vendor ID, and email content are required" });
    }

    // Get RFP context for AI parsing
    const [rfp] = await db.select().from(rfps).where(eq(rfps.id, rfpId));
    const items = await db
      .select()
      .from(rfpItems)
      .where(eq(rfpItems.rfpId, rfpId));

    const rfpContext = JSON.stringify({ rfp, items });

    // Parse proposal with AI
    const parsed = await parseProposalEmail(emailContent, rfpContext);

    // Store proposal
    const [proposal] = await db
      .insert(proposals)
      .values({
        rfpId,
        vendorId,
        emailContent,
        parsedData: parsed,
        totalPrice: parsed.totalPrice?.toString() || null,
        deliveryTime: parsed.deliveryTime || null,
        terms: parsed.terms || null,
      })
      .returning();

    res.json({ message: "Proposal submitted and parsed", proposal, parsed });
  } catch (error) {
    console.error("Error submitting proposal:", error);
    res.status(500).json({ error: "Failed to submit proposal" });
  }
});

// Get proposal by ID
router.get("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id) {
    return res.status(401).json({ error: "Proposal not found" });
  }

  try {
    const [proposal] = await db
      .select()
      .from(proposals)
      .where(eq(proposals.id, parseInt(id)));

    if (!proposal) {
      return res.status(404).json({ error: "Proposal not found" });
    }

    res.json(proposal);
  } catch (error) {
    console.error("Error fetching proposal:", error);
    res.status(500).json({ error: "Failed to fetch proposal" });
  }
});

export default router;
