import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Plus, Calendar, DollarSign, Loader2 } from "lucide-react";
import { getAllRFPs } from "../api/client";
import type { RFP } from "../types";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";

export default function RFPList() {
  const [rfps, setRfps] = useState<RFP[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadRFPs();
  }, []);

  const loadRFPs = async () => {
    try {
      const data = await getAllRFPs();
      setRfps(data);
    } catch (error) {
      console.error("Failed to load RFPs:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusVariant = (status: string) => {
    if (status === "sent") return "default";
    if (status === "draft") return "secondary";
    return "outline";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="px-4">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">RFPs</h1>
          <p className="text-muted-foreground">
            Manage your requests for proposals
          </p>
        </div>
        <Button onClick={() => navigate("/rfps/create")}>
          <Plus className="mr-2 h-4 w-4" />
          Create New RFP
        </Button>
      </div>

      {rfps.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="rounded-full bg-muted p-4 mb-4">
              <Plus className="h-8 w-8 text-muted-foreground" />
            </div>
            <CardTitle className="mb-2">No RFPs yet</CardTitle>
            <CardDescription className="mb-4">
              Get started by creating your first RFP
            </CardDescription>
            <Button onClick={() => navigate("/rfps/create")}>
              <Plus className="mr-2 h-4 w-4" />
              Create RFP
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {rfps.map((rfp) => (
            <Card
              key={rfp.id}
              className="cursor-pointer transition-shadow hover:shadow-md"
              onClick={() => navigate(`/rfps/${rfp.id}`)}
            >
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="space-y-1 flex-1">
                    <CardTitle className="text-xl">{rfp.title}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {rfp.description}
                    </CardDescription>
                  </div>
                  <Badge
                    variant={getStatusVariant(rfp.status)}
                    className="ml-2"
                  >
                    {rfp.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  {rfp.budget && (
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      <span>${rfp.budget}</span>
                    </div>
                  )}
                  {rfp.deliveryDeadline && (
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {new Date(rfp.deliveryDeadline).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  {rfp.createdAt && (
                    <div className="text-xs">
                      Created {new Date(rfp.createdAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
