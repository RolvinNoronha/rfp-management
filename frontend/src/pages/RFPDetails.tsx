import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  FileText,
  Mail,
  Package,
  Loader2,
} from "lucide-react";
import type { RFP, RFPItem, Vendor } from "../types";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Checkbox } from "../components/ui/checkbox";
import { Label } from "../components/ui/label";
import APIClient from "../api/client";

export default function RFPDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [rfp, setRfp] = useState<RFP | null>(null);
  const [items, setItems] = useState<RFPItem[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [selectedVendors, setSelectedVendors] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const rfpData = await APIClient.getRFPById(Number(id));
      setRfp(rfpData.rfp);
      setItems(rfpData.items);

      const vendorsData = await APIClient.getAllVendors();
      setVendors(vendorsData);
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendRFP = async () => {
    if (selectedVendors.length === 0) {
      alert("Please select at least one vendor");
      return;
    }

    setSending(true);
    try {
      await APIClient.sendRFPToVendors(Number(id), selectedVendors);
      alert("RFP sent successfully!");
      loadData(); // Reload to update status
    } catch (error) {
      console.error("Failed to send RFP:", error);
      alert("Failed to send RFP");
    } finally {
      setSending(false);
    }
  };

  const toggleVendor = (vendorId: number) => {
    setSelectedVendors((prev) =>
      prev.includes(vendorId)
        ? prev.filter((id) => id !== vendorId)
        : [...prev, vendorId]
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!rfp) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <FileText className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-lg font-medium">RFP not found</p>
      </div>
    );
  }

  const getStatusVariant = (status: string) => {
    if (status === "sent") return "default";
    if (status === "draft") return "secondary";
    return "outline";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <Button
        variant="ghost"
        onClick={() => navigate("/rfps")}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to RFPs
      </Button>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2 text-gray-900">
            {rfp.title}
          </h1>
          <Badge variant={getStatusVariant(rfp.status)} className="text-sm">
            {rfp.status}
          </Badge>
        </div>
        <Button
          onClick={() => navigate(`/rfps/${id}/comparison`)}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          <FileText className="mr-2 h-4 w-4" />
          View Proposals & Comparison
        </Button>
      </div>

      <Card className="mb-6 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-gray-900">Description</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700">{rfp.description}</p>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 mb-6">
        <Card className="bg-white shadow-sm">
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <DollarSign className="h-4 w-4 mr-2 text-muted-foreground" />
            <CardTitle className="text-sm font-medium">Budget</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {rfp.budget ? `$${rfp.budget}` : "Not specified"}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm">
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
            <CardTitle className="text-sm font-medium">
              Delivery Deadline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {rfp.deliveryDeadline
                ? new Date(rfp.deliveryDeadline).toLocaleDateString()
                : "Not specified"}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm">
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payment Terms</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg">{rfp.paymentTerms || "Not specified"}</div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm">
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Warranty</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg">{rfp.warranty || "Not specified"}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-900">
            <Package className="h-5 w-5 text-blue-600" />
            Items Required
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="p-4 rounded-lg border bg-muted/50">
              <div className="font-medium flex justify-between items-start">
                <span>{item.itemName}</span>
                <Badge variant="secondary">Qty: {item.quantity}</Badge>
              </div>
              {item.specifications && (
                <p className="text-sm text-muted-foreground mt-2">
                  {item.specifications}
                </p>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {rfp.status === "draft" && (
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-900">
              <Mail className="h-5 w-5 text-blue-600" />
              Send to Vendors
            </CardTitle>
            <CardDescription className="text-gray-600">
              Select the vendors you want to send this RFP to
            </CardDescription>
          </CardHeader>
          <CardContent>
            {vendors.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">
                  No vendors available.
                </p>
                <Button variant="outline" onClick={() => navigate("/vendors")}>
                  Add vendors first
                </Button>
              </div>
            ) : (
              <>
                <div className="space-y-3 mb-6">
                  {vendors.map((vendor) => (
                    <div
                      key={vendor.id}
                      className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer"
                      onClick={() => toggleVendor(vendor.id)}
                    >
                      <Checkbox
                        checked={selectedVendors.includes(vendor.id)}
                        onCheckedChange={() => toggleVendor(vendor.id)}
                      />
                      <Label
                        htmlFor={`vendor-${vendor.id}`}
                        className="flex-1 cursor-pointer"
                      >
                        <div className="font-medium">{vendor.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {vendor.email}
                        </div>
                      </Label>
                    </div>
                  ))}
                </div>
                <Button
                  onClick={handleSendRFP}
                  disabled={sending || selectedVendors.length === 0}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {sending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Mail className="mr-2 h-4 w-4" />
                      Send RFP to {selectedVendors.length} vendor
                      {selectedVendors.length !== 1 ? "s" : ""}
                    </>
                  )}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
