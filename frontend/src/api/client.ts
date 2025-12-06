import type { AxiosRequestConfig } from "axios";
import type { RequestMethod, ResponseType } from "../types";
import axios from "axios";

const baseApiUrl = import.meta.env.VITE_API_BASE_URL;

class APIClientClass {
  private static instance: APIClientClass;
  private baseUrl: string;

  private constructor() {
    this.baseUrl = baseApiUrl;
  }

  public static getInstance(): APIClientClass {
    if (!APIClientClass.instance) {
      APIClientClass.instance = new APIClientClass();
    }
    return APIClientClass.instance;
  }

  private async request<T>(
    url: string,
    headers: Record<string, string> | null,
    data: string | null,
    method: RequestMethod
  ): Promise<T> {
    const reqOptions: AxiosRequestConfig = {
      url: `${this.baseUrl}${url}`,
      method: method,
      headers: {
        "Content-Type": "application/json",
        ...(headers || {}),
      },
    };

    if (method !== "GET" && data) {
      reqOptions.data = data;
    }

    try {
      const response = await axios.request<ResponseType>(reqOptions);
      // Extract data from ResponseType wrapper
      if (response.data.success) {
        return response.data.data as T;
      } else {
        throw new Error(response.data.message || "API request failed");
      }
    } catch (error) {
      console.error("Failed to make API request: ", error);
      throw error;
    }
  }

  // RFP APIs
  createRFP = async (naturalLanguageInput: string) => {
    return this.request<{ rfp: any; items: any[] }>(
      `/api/rfps/create`,
      null,
      JSON.stringify({ naturalLanguageInput }),
      "POST"
    );
  };

  getAllRFPs = async () => {
    return this.request<any[]>(`/api/rfps`, null, null, "GET");
  };

  getRFPById = async (id: number) => {
    return this.request<{ rfp: any; items: any[] }>(
      `/api/rfps/${id}`,
      null,
      null,
      "GET"
    );
  };

  sendRFPToVendors = async (rfpId: number, vendorIds: number[]) => {
    return this.request<null>(
      `/api/rfps/${rfpId}/send`,
      null,
      JSON.stringify({ vendorIds }),
      "POST"
    );
  };

  getRFPProposals = async (rfpId: number) => {
    return this.request<any[]>(
      `/api/rfps/${rfpId}/proposals`,
      null,
      null,
      "GET"
    );
  };

  getRFPComparison = async (rfpId: number) => {
    return this.request<any>(
      `/api/rfps/${rfpId}/comparison`,
      null,
      null,
      "GET"
    );
  };

  // Vendor APIs
  createVendor = async (vendor: {
    name: string;
    email: string;
    contactPerson?: string;
    phone?: string;
  }) => {
    return this.request<any>(
      `/api/vendors`,
      null,
      JSON.stringify(vendor),
      "POST"
    );
  };

  getAllVendors = async () => {
    return this.request<any[]>(`/api/vendors`, null, null, "GET");
  };

  getVendorById = async (id: number) => {
    return this.request<any>(`/api/vendors/${id}`, null, null, "GET");
  };

  updateVendor = async (id: number, vendor: any) => {
    return this.request<any>(
      `/api/vendors/${id}`,
      null,
      JSON.stringify(vendor),
      "PUT"
    );
  };

  deleteVendor = async (id: number) => {
    return this.request<null>(`/api/vendors/${id}`, null, null, "DELETE");
  };

  // Proposal APIs
  submitManualProposal = async (data: {
    rfpId: number;
    vendorId: number;
    emailContent: string;
  }) => {
    return this.request<any>(
      `/api/proposals/manual`,
      null,
      JSON.stringify(data),
      "POST"
    );
  };
}

const APIClient = APIClientClass.getInstance();

export default APIClient;
