export interface RFP {
  id: number;
  title: string;
  description: string;
  budget: string | null;
  deliveryDeadline: string | null;
  paymentTerms: string | null;
  warranty: string | null;
  createdAt: string;
  status: string;
}

export interface RFPItem {
  id: number;
  rfpId: number;
  itemName: string;
  quantity: number;
  specifications: string | null;
}

export interface Vendor {
  id: number;
  name: string;
  email: string;
  contactPerson: string | null;
  phone: string | null;
  createdAt: string;
}

export interface Proposal {
  id: number;
  rfpId: number;
  vendorId: number;
  emailContent: string;
  parsedData: any;
  totalPrice: string | null;
  deliveryTime: string | null;
  terms: string | null;
  aiScore: string | null;
  receivedAt: string;
}

export interface ProposalWithVendor {
  proposal: Proposal;
  vendor: Vendor;
}

export interface ComparisonScore {
  vendorId: number;
  vendorName: string;
  score: number;
  strengths: string[];
  weaknesses: string[];
}

export interface Comparison {
  summary: string;
  recommendations: string;
  scores: ComparisonScore[];
  proposals: ProposalWithVendor[];
}

export type RequestMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

export interface ResponseType {
  success: boolean;
  message: string;
  errors: any;
  data: any;
}
