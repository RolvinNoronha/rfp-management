import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import {
  ArrowLeft,
  ChevronDown,
  Loader2,
  Plus,
  TrendingUp,
  DollarSign,
  Clock,
  FileText,
} from "lucide-react";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../components/ui/collapsible";
import { Badge } from "../components/ui/badge";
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
      const data = await APIClient.getAllVendors();
      setVendors(data);
    } catch (error) {
      console.error("Failed to load vendors:", error);
    }
  };

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await APIClient.submitManualProposal({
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
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return "bg-green-50 border-green-200";
    if (score >= 60) return "bg-yellow-50 border-yellow-200";
    return "bg-red-50 border-red-200";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <Button
        variant="ghost"
        onClick={() => navigate(`/rfps/${id}`)}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to RFP
      </Button>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Proposal Comparison
          </h1>
          <p className="text-gray-600 mt-1">
            AI-powered analysis of vendor proposals
          </p>
        </div>
        <Button
          onClick={() => setShowProposalForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus className="mr-2 h-4 w-4" />
          Submit Test Proposal
        </Button>
      </div>

      <Dialog open={showProposalForm} onOpenChange={setShowProposalForm}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Submit Manual Proposal (For Testing)</DialogTitle>
            <DialogDescription>
              Submit a test proposal to see how the AI analysis works.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitProposal}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="vendor">Vendor</Label>
                <select
                  id="vendor"
                  value={proposalForm.vendorId}
                  onChange={(e) =>
                    setProposalForm({
                      ...proposalForm,
                      vendorId: e.target.value,
                    })
                  }
                  required
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="">Select a vendor</option>
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.email})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="content">Proposal Content</Label>
                <Textarea
                  id="content"
                  value={proposalForm.emailContent}
                  onChange={(e) =>
                    setProposalForm({
                      ...proposalForm,
                      emailContent: e.target.value,
                    })
                  }
                  required
                  placeholder="Enter the vendor's proposal email content here..."
                  className="min-h-[150px] max-h-[300px]"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">
                <Plus className="mr-2 h-4 w-4" />
                Submit Proposal
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {!comparison ? (
        <Card className="bg-white shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="rounded-full bg-blue-50 p-4 mb-4">
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
            <CardTitle className="mb-2 text-gray-900">
              No proposals received yet
            </CardTitle>
            <CardDescription className="text-gray-600">
              Proposals will appear here once vendors respond to the RFP.
            </CardDescription>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="mb-8 bg-gradient-to-br from-blue-50 via-blue-50 to-purple-50 border-blue-100 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-gray-900">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                AI Analysis Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2 text-gray-900">Summary</h3>
                <p className="text-gray-700">{comparison.summary}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2 text-gray-900">
                  Recommendations
                </h3>
                <p className="text-gray-700">{comparison.recommendations}</p>
              </div>
            </CardContent>
          </Card>

          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight mb-6 text-gray-900">
              Vendor Scores
            </h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {comparison.scores.map((score) => (
                <Card
                  key={score.vendorId}
                  className={`${getScoreBgColor(score.score)} shadow-sm`}
                >
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-xl">
                        {score.vendorName}
                      </CardTitle>
                      <Badge
                        variant="secondary"
                        className={`text-2xl font-bold ${getScoreColor(
                          score.score
                        )}`}
                      >
                        {score.score}/100
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4">
                      <div>
                        <h4 className="font-semibold text-green-600 flex items-center gap-1 mb-2">
                          <span className="text-lg">✓</span> Strengths
                        </h4>
                        <ul className="space-y-1 text-sm text-muted-foreground">
                          {score.strengths.map((s, i) => (
                            <li key={i} className="flex gap-2">
                              <span>•</span>
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-semibold text-red-600 flex items-center gap-1 mb-2">
                          <span className="text-lg">⚠</span> Weaknesses
                        </h4>
                        <ul className="space-y-1 text-sm text-muted-foreground">
                          {score.weaknesses.map((w, i) => (
                            <li key={i} className="flex gap-2">
                              <span>•</span>
                              <span>{w}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight mb-6 text-gray-900">
              Detailed Proposals
            </h2>
            <div className="grid gap-4">
              {comparison.proposals.map(({ proposal, vendor }) => (
                <Card key={proposal.id} className="bg-white shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-xl">{vendor.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-2 mb-4">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="text-sm font-medium">Total Price</div>
                          <div className="text-lg font-bold">
                            {proposal.totalPrice
                              ? `$${proposal.totalPrice}`
                              : "Not specified"}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="text-sm font-medium">
                            Delivery Time
                          </div>
                          <div className="text-lg font-bold">
                            {proposal.deliveryTime || "Not specified"}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mb-4">
                      <div className="text-sm font-medium mb-1">Terms</div>
                      <p className="text-sm text-muted-foreground">
                        {proposal.terms || "Not specified"}
                      </p>
                    </div>
                    <Collapsible>
                      <CollapsibleTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
                        >
                          <ChevronDown className="mr-2 h-4 w-4" />
                          View Original Email
                        </Button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="mt-4">
                        <pre className="p-4 bg-muted rounded-lg text-sm whitespace-pre-wrap break-words">
                          {proposal.emailContent}
                        </pre>
                      </CollapsibleContent>
                    </Collapsible>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
