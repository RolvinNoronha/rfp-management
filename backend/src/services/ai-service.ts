import { GoogleGenAI } from "@google/genai";
import { GEMINI_API_KEY, GEMINI_MODEL_NAME } from "../config/env-config.js";

const genAI = new GoogleGenAI({ apiKey: GEMINI_API_KEY! });

export interface ParsedRFP {
  title: string;
  description: string;
  budget?: number;
  deliveryDeadline?: string;
  paymentTerms?: string;
  warranty?: string;
  items: Array<{
    itemName: string;
    quantity: number;
    specifications: string;
  }>;
}

export interface ParsedProposal {
  totalPrice?: number;
  deliveryTime?: string;
  terms?: string;
  itemBreakdown?: Array<{
    item: string;
    price: number;
    quantity: number;
  }>;
  warranty?: string;
  paymentTerms?: string;
}

export interface ProposalComparison {
  summary: string;
  recommendations: string;
  scores: Array<{
    vendorId: number;
    vendorName: string;
    score: number;
    strengths: string[];
    weaknesses: string[];
  }>;
}

export async function parseRFPFromNaturalLanguage(
  input: string
): Promise<ParsedRFP> {
  const prompt = `You are an expert procurement assistant. Parse the following natural language RFP request into structured data.
Extract:
- A clear title for the RFP
- A detailed description
- Total budget (if mentioned, as a number)
- Delivery deadline (if mentioned, as ISO date string. Ex. if mentioned 30 days, add 30 days to the current day and provide the ISO date string)
- Payment terms (if mentioned)
- Warranty requirements (if mentioned)
- List of items with: item name, quantity, and specifications

Input: "${input}"

Respond ONLY with valid JSON in this exact format:
{
  "title": "string",
  "description": "string",
  "budget": number or null,
  "deliveryDeadline": "string" or null,
  "paymentTerms": "string" or null,
  "warranty": "string" or null,
  "items": [
    {
      "itemName": "string",
      "quantity": number,
      "specifications": "string"
    }
  ]
}`;

  const response = await genAI.models.generateContent({
    model: GEMINI_MODEL_NAME!,
    contents: prompt,
  });

  const text = response.text?.trim();

  if (!text) {
    throw new Error("Response text is empty. Unable to parse RFP.");
  }

  // Attempt to extract JSON from the response
  const jsonMatch =
    text.match(/```json\s*([\s\S]*?)\s*```/) ||
    text.match(/```\s*([\s\S]*?)\s*```/);

  // Check if jsonMatch is null or undefined before accessing its properties
  const jsonText = jsonMatch && jsonMatch[1] ? jsonMatch[1].trim() : text;

  try {
    return JSON.parse(jsonText);
  } catch (err) {
    throw new Error("Failed to parse JSON from the response.");
  }
}

export async function parseProposalEmail(
  emailContent: string,
  rfpContext: string
): Promise<ParsedProposal> {
  const prompt = `You are an expert procurement assistant. Parse the following vendor proposal email into structured data.

RFP Context:
${rfpContext}

Vendor Email:
"${emailContent}"

Extract:
- Total price (as a number)
- Delivery time/timeline
- Terms and conditions
- Item-by-item price breakdown if available
- Warranty information
- Payment terms

Respond ONLY with valid JSON in this exact format:
{
  "totalPrice": number or null,
  "deliveryTime": "string" or null,
  "terms": "string" or null,
  "itemBreakdown": [
    {
      "item": "string",
      "price": number,
      "quantity": number
    }
  ] or null,
  "warranty": "string" or null,
  "paymentTerms": "string" or null
}`;

  const response = await genAI.models.generateContent({
    model: GEMINI_MODEL_NAME!,
    contents: prompt,
  });

  const text = response.text?.trim();

  if (!text) {
    throw new Error("Response text is empty. Unable to parse the proposal.");
  }

  const jsonMatch =
    text.match(/```json\s*([\s\S]*?)\s*```/) ||
    text.match(/```\s*([\s\S]*?)\s*```/);

  // Check if jsonMatch is null or undefined before accessing its properties
  const jsonText = jsonMatch && jsonMatch[1] ? jsonMatch[1].trim() : text;

  try {
    return JSON.parse(jsonText);
  } catch (err) {
    throw new Error("Failed to parse JSON from the proposal response.");
  }
}

export async function compareProposals(
  rfpData: any,
  proposals: Array<{ vendor: any; proposal: any }>
): Promise<ProposalComparison> {
  const prompt = `You are an expert procurement analyst. Compare the following vendor proposals for an RFP and provide a comprehensive analysis.

RFP Details:
${JSON.stringify(rfpData, null, 2)}

Vendor Proposals:
${JSON.stringify(proposals, null, 2)}

Analyze and compare based on:
1. Price competitiveness
2. Delivery timeline
3. Terms and conditions favorability
4. Warranty and support
5. Completeness of response
6. Overall value for money

Provide:
- A summary of key differences
- Clear recommendations
- A score (0-100) for each vendor with justification
- Strengths and weaknesses for each vendor

Respond ONLY with valid JSON in this exact format:
{
  "summary": "string - brief overview of the comparison",
  "recommendations": "string - which vendor to choose and why",
  "scores": [
    {
      "vendorId": number,
      "vendorName": "string",
      "score": number (0-100),
      "strengths": ["string", "string"],
      "weaknesses": ["string", "string"]
    }
  ]
}`;

  const response = await genAI.models.generateContent({
    model: GEMINI_MODEL_NAME!,
    contents: prompt,
  });

  const text = response.text?.trim();

  if (!text) {
    throw new Error("Response text is empty. Unable to compare proposals.");
  }

  const jsonMatch =
    text.match(/```json\s*([\s\S]*?)\s*```/) ||
    text.match(/```\s*([\s\S]*?)\s*```/);

  // Check if jsonMatch is null or undefined before accessing its properties
  const jsonText = jsonMatch && jsonMatch[1] ? jsonMatch[1].trim() : text;

  try {
    return JSON.parse(jsonText);
  } catch (err) {
    throw new Error(
      "Failed to parse JSON from the proposal comparison response."
    );
  }
}
