import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import APIClient from "../api/client";
import type { Comparison as ComparisonType, Vendor } from "../types";

export default function Comparison() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [comparison, setComparison] = useState<ComparisonType | null>(null);
  const [loading, setLoading] = useState(true);
  const [showProposalForm, setShowProposalForm] = useState(false);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [proposalForm, setProposalForm] = useState({
    vendorId: "",
    emailContent: "",
  });

  useEffect(() => {
    loadComparison();
    loadVendors();
  }, [id]);

  const loadComparison = async () => {
    try {
      const data = await APIClient.getRFPComparison(Number(id));
      setComparison(data);
    } catch (error: any) {
      console.error("Failed to load comparison:", error);
      if (error.response?.status === 404) {
        // No proposals yet
      }
    } finally {
      setLoading(false);
    }
  };

  const loadVendors = async () => {
    try {
      const data = await getAllVendors();
      setVendors(data);
    } catch (error) {
      console.error("Failed to load vendors:", error);
    }
  };

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submitManualProposal({
        rfpId: Number(id),
        vendorId: Number(proposalForm.vendorId),
        emailContent: proposalForm.emailContent,
      });
      alert("Proposal submitted successfully!");
      setShowProposalForm(false);
      setProposalForm({ vendorId: "", emailContent: "" });
      loadComparison();
    } catch (error) {
      console.error("Failed to submit proposal:", error);
      alert("Failed to submit proposal");
    }
  };

  if (loading) {
    return <div style={{ padding: "20px" }}>Loading...</div>;
  }

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      <button
        onClick={() => navigate(`/rfps/${id}`)}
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
        ← Back to RFP
      </button>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h1>Proposal Comparison</h1>
        <button
          onClick={() => setShowProposalForm(!showProposalForm)}
          style={{
            padding: "10px 20px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          {showProposalForm ? "Cancel" : "Submit Test Proposal"}
        </button>
      </div>

      {showProposalForm && (
        <div
          style={{
            marginBottom: "30px",
            padding: "20px",
            border: "1px solid #ddd",
            borderRadius: "8px",
          }}
        >
          <h3>Submit Manual Proposal (For Testing)</h3>
          <form onSubmit={handleSubmitProposal}>
            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", marginBottom: "5px" }}>
                Vendor:
              </label>
              <select
                value={proposalForm.vendorId}
                onChange={(e) =>
                  setProposalForm({ ...proposalForm, vendorId: e.target.value })
                }
                required
                style={{
                  width: "100%",
                  padding: "8px",
                  borderRadius: "4px",
                  border: "1px solid #ddd",
                }}
              >
                <option value="">Select a vendor</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.email})
                  </option>
                ))}
              </select>
            </div>
            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", marginBottom: "5px" }}>
                Proposal Content:
              </label>
              <textarea
                value={proposalForm.emailContent}
                onChange={(e) =>
                  setProposalForm({
                    ...proposalForm,
                    emailContent: e.target.value,
                  })
                }
                required
                placeholder="Enter the vendor's proposal email content here..."
                style={{
                  width: "100%",
                  minHeight: "150px",
                  padding: "8px",
                  borderRadius: "4px",
                  border: "1px solid #ddd",
                  fontFamily: "inherit",
                }}
              />
            </div>
            <button
              type="submit"
              style={{
                padding: "10px 20px",
                backgroundColor: "#28a745",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Submit Proposal
            </button>
          </form>
        </div>
      )}

      {!comparison ? (
        <div
          style={{
            padding: "40px",
            textAlign: "center",
            backgroundColor: "#f8f9fa",
            borderRadius: "8px",
          }}
        >
          <h3>No proposals received yet</h3>
          <p>Proposals will appear here once vendors respond to the RFP.</p>
        </div>
      ) : (
        <>
          <div
            style={{
              marginBottom: "30px",
              padding: "20px",
              backgroundColor: "#f8f9fa",
              borderRadius: "8px",
            }}
          >
            <h2>AI Analysis Summary</h2>
            <p style={{ marginBottom: "15px" }}>{comparison.summary}</p>
            <h3>Recommendations</h3>
            <p>{comparison.recommendations}</p>
          </div>

          <h2>Vendor Scores</h2>
          <div style={{ display: "grid", gap: "15px", marginBottom: "30px" }}>
            {comparison.scores.map((score) => (
              <div
                key={score.vendorId}
                style={{
                  padding: "20px",
                  border: "2px solid #ddd",
                  borderRadius: "8px",
                  backgroundColor:
                    score.score >= 80
                      ? "#d4edda"
                      : score.score >= 60
                      ? "#fff3cd"
                      : "#f8d7da",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "15px",
                  }}
                >
                  <h3 style={{ margin: 0 }}>{score.vendorName}</h3>
                  <span
                    style={{
                      fontSize: "24px",
                      fontWeight: "bold",
                      color:
                        score.score >= 80
                          ? "#155724"
                          : score.score >= 60
                          ? "#856404"
                          : "#721c24",
                    }}
                  >
                    {score.score}/100
                  </span>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "15px",
                  }}
                >
                  <div>
                    <strong style={{ color: "#28a745" }}>Strengths:</strong>
                    <ul style={{ marginTop: "5px" }}>
                      {score.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <strong style={{ color: "#dc3545" }}>Weaknesses:</strong>
                    <ul style={{ marginTop: "5px" }}>
                      {score.weaknesses.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h2>Detailed Proposals</h2>
          <div style={{ display: "grid", gap: "15px" }}>
            {comparison.proposals.map(({ proposal, vendor }) => (
              <div
                key={proposal.id}
                style={{
                  padding: "20px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                }}
              >
                <h3>{vendor.name}</h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "10px",
                    marginBottom: "15px",
                  }}
                >
                  <div>
                    <strong>Total Price:</strong>{" "}
                    {proposal.totalPrice
                      ? `$${proposal.totalPrice}`
                      : "Not specified"}
                  </div>
                  <div>
                    <strong>Delivery Time:</strong>{" "}
                    {proposal.deliveryTime || "Not specified"}
                  </div>
                </div>
                <div style={{ marginBottom: "10px" }}>
                  <strong>Terms:</strong>
                  <p>{proposal.terms || "Not specified"}</p>
                </div>
                <details>
                  <summary style={{ cursor: "pointer", color: "#007bff" }}>
                    View Original Email
                  </summary>
                  <pre
                    style={{
                      marginTop: "10px",
                      padding: "10px",
                      backgroundColor: "#f8f9fa",
                      borderRadius: "4px",
                      whiteSpace: "pre-wrap",
                      wordWrap: "break-word",
                    }}
                  >
                    {proposal.emailContent}
                  </pre>
                </details>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
