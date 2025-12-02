import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { getRFPById, getAllVendors, sendRFPToVendors } from "../api/client";
import type { RFP, RFPItem, Vendor } from "../types";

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
      const rfpData = await getRFPById(Number(id));
      setRfp(rfpData.rfp);
      setItems(rfpData.items);

      const vendorsData = await getAllVendors();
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
      await sendRFPToVendors(Number(id), selectedVendors);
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
    return <div style={{ padding: "20px" }}>Loading...</div>;
  }

  if (!rfp) {
    return <div style={{ padding: "20px" }}>RFP not found</div>;
  }

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      <button
        onClick={() => navigate("/rfps")}
        style={{
          marginBottom: "20px",
          padding: "8px 16px",
          backgroundColor: "#6c757d",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: "pointer",
        }}
      >
        ← Back to RFPs
      </button>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "start",
          marginBottom: "20px",
        }}
      >
        <div>
          <h1>{rfp.title}</h1>
          <span
            style={{
              display: "inline-block",
              padding: "4px 12px",
              backgroundColor: rfp.status === "sent" ? "#28a745" : "#ffc107",
              color: "white",
              borderRadius: "4px",
              fontSize: "14px",
            }}
          >
            {rfp.status}
          </span>
        </div>
        <button
          onClick={() => navigate(`/rfps/${id}/comparison`)}
          style={{
            padding: "10px 20px",
            backgroundColor: "#17a2b8",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          View Proposals & Comparison
        </button>
      </div>

      <div style={{ marginBottom: "30px" }}>
        <h3>Description</h3>
        <p>{rfp.description}</p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "20px",
          marginBottom: "30px",
        }}
      >
        <div>
          <strong>Budget:</strong>{" "}
          {rfp.budget ? `$${rfp.budget}` : "Not specified"}
        </div>
        <div>
          <strong>Delivery Deadline:</strong>{" "}
          {rfp.deliveryDeadline
            ? new Date(rfp.deliveryDeadline).toLocaleDateString()
            : "Not specified"}
        </div>
        <div>
          <strong>Payment Terms:</strong> {rfp.paymentTerms || "Not specified"}
        </div>
        <div>
          <strong>Warranty:</strong> {rfp.warranty || "Not specified"}
        </div>
      </div>

      <h3>Items Required</h3>
      <div style={{ marginBottom: "30px" }}>
        {items.map((item) => (
          <div
            key={item.id}
            style={{
              padding: "15px",
              border: "1px solid #ddd",
              borderRadius: "4px",
              marginBottom: "10px",
            }}
          >
            <strong>{item.itemName}</strong> - Quantity: {item.quantity}
            <br />
            <small style={{ color: "#666" }}>{item.specifications}</small>
          </div>
        ))}
      </div>

      {rfp.status === "draft" && (
        <>
          <h3>Send to Vendors</h3>
          <div style={{ marginBottom: "20px" }}>
            {vendors.length === 0 ? (
              <p>
                No vendors available.{" "}
                <a href="/vendors" style={{ color: "#007bff" }}>
                  Add vendors first
                </a>
              </p>
            ) : (
              <>
                <div
                  style={{ display: "grid", gap: "10px", marginBottom: "15px" }}
                >
                  {vendors.map((vendor) => (
                    <label
                      key={vendor.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        padding: "10px",
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={selectedVendors.includes(vendor.id)}
                        onChange={() => toggleVendor(vendor.id)}
                        style={{ marginRight: "10px" }}
                      />
                      <div>
                        <strong>{vendor.name}</strong>
                        <br />
                        <small style={{ color: "#666" }}>{vendor.email}</small>
                      </div>
                    </label>
                  ))}
                </div>
                <button
                  onClick={handleSendRFP}
                  disabled={sending || selectedVendors.length === 0}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: sending ? "#ccc" : "#28a745",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: sending ? "not-allowed" : "pointer",
                  }}
                >
                  {sending ? "Sending..." : "Send RFP"}
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
