import nodemailer from "nodemailer";
import {
  AHASEND_FROM_EMAIL,
  AHASEND_SMTP_HOST,
  AHASEND_SMTP_PASSWORD,
  AHASEND_SMTP_PORT,
  AHASEND_SMTP_USER,
} from "../config/env-config.js";

interface RFPEmailData {
  rfpTitle: string;
  description: string;
  budget?: string;
  deliveryDeadline?: string;
  paymentTerms?: string;
  warranty?: string;
  items: Array<{
    itemName: string;
    quantity: number;
    specifications: string;
  }>;
}

// Create transporter using AhaSend SMTP
const transporter = nodemailer.createTransport({
  host: AHASEND_SMTP_HOST || "smtp.ahasend.com",
  port: Number(AHASEND_SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: AHASEND_SMTP_USER || "",
    pass: AHASEND_SMTP_PASSWORD || "",
  },
});

export async function sendRFPEmail(
  vendorEmail: string,
  vendorName: string,
  rfpData: RFPEmailData,
  rfpId: number
): Promise<void> {
  const itemsList = rfpData.items
    .map(
      (item) =>
        `- ${item.itemName}: Quantity ${item.quantity}\n  Specifications: ${item.specifications}`
    )
    .join("\n");

  const emailBody = `Dear ${vendorName},

We are pleased to invite you to submit a proposal for the following Request for Proposal (RFP):

RFP Title: ${rfpData.rfpTitle}

Description:
${rfpData.description}

Items Required:
${itemsList}

${rfpData.budget ? `Budget: $${rfpData.budget}` : ""}
${
  rfpData.deliveryDeadline
    ? `Delivery Deadline: ${rfpData.deliveryDeadline}`
    : ""
}
${rfpData.paymentTerms ? `Payment Terms: ${rfpData.paymentTerms}` : ""}
${rfpData.warranty ? `Warranty Requirements: ${rfpData.warranty}` : ""}

Please submit your proposal by replying to this email with:
1. Itemized pricing for each item
2. Total cost
3. Delivery timeline
4. Payment terms
5. Warranty and support details
6. Any additional terms and conditions

We look forward to receiving your proposal.

Best regards,
Procurement Team

---
RFP Reference ID: RFP-${rfpId}
`;

  await transporter.sendMail({
    from: AHASEND_FROM_EMAIL || "procurement@company.com",
    to: vendorEmail,
    subject: `Request for Proposal: ${rfpData.rfpTitle} (RFP-${rfpId})`,
    text: emailBody,
  });
}

export async function sendTestEmail(to: string): Promise<boolean> {
  try {
    await transporter.sendMail({
      from: AHASEND_FROM_EMAIL || "procurement@company.com",
      to,
      subject: "Test Email from RFP Management System",
      text: "This is a test email to verify email configuration.",
    });
    return true;
  } catch (error) {
    console.error("Email send error:", error);
    return false;
  }
}
