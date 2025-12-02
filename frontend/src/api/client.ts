import type { AxiosRequestConfig } from "axios";
import type { ResponseType, RequestMethod } from "../types";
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
      const response = await axios.request<T>(reqOptions);
      return response.data;
    } catch (error) {
      console.error("Failed to make API request: ", error);
      throw error;
    }
  }

  // RFP APIs
  createRFP = async (naturalLanguageInput: string) => {
    return this.request<ResponseType>(
      `/api/rfps/create`,
      null,
      JSON.stringify(naturalLanguageInput),
      "POST"
    );
  };

  getAllRFPs = async () => {
    return this.request<ResponseType>(`/api/rfps`, null, null, "GET");
  };

  getRFPById = async (id: number) => {
    return this.request<ResponseType>(`/api/rfps/${id}`, null, null, "GET");
  };

  sendRFPToVendors = async (rfpId: number, vendorIds: number[]) => {
    return this.request(
      `/api/rfps/${rfpId}/send`,
      null,
      JSON.stringify(vendorIds),
      "POST"
    );
  };

  getRFPProposals = async (rfpId: number) => {
    return this.request(`/api/rfps/${rfpId}/proposals`, null, null, "GET");
  };

  getRFPComparison = async (rfpId: number) => {
    return this.request<ResponseType>(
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
    return this.request(`/api/vendors`, null, JSON.stringify(vendor), "POST");
  };

  getAllVendors = async () => {
    return this.request(`/api/vendors`, null, null, "GET");
  };

  getVendorById = async (id: number) => {
    return this.request(`/api/vendors/${id}`, null, null, "GET");
  };

  updateVendor = async (id: number, vendor: any) => {
    return this.request(
      `/api/vendors/${id}`,
      null,
      JSON.stringify(vendor),
      "PUT"
    );
  };

  deleteVendor = async (id: number) => {
    return this.request(`/api/vendors/${id}`, null, null, "DELETE");
  };

  // Proposal APIs
  submitManualProposal = async (data: {
    rfpId: number;
    vendorId: number;
    emailContent: string;
  }) => {
    return this.request(
      `/api/proposals/manual`,
      null,
      JSON.stringify(data),
      "POST"
    );
  };
}

const APIClient = APIClientClass.getInstance();

export default APIClient;
