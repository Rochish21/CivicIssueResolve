import API_BASE_URL from "@/config";
import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, X, FileText, Image as ImageIcon ,RefreshCcw} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getStatusClass,getStatusIcon } from "@/contexts/getClasses";
import { useToast } from "@/hooks/use-toast";

type IssueBrief = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: "pending" | "verified" | "in_progress" | "resolved";
  dateReported: string;
  location: string;
  priority: "low" | "medium" | "high";
  reportedBy: string;
  assignedTo?: string;
  issue_id:string;
};

const FLAG_TYPES = [
  { value: "false", label: "False / Invalid" },
  { value: "abusive", label: "Abusive / Offensive" },
  { value: "improper", label: "Improper / Sensitive" },
];

const AssignedReports = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [issues, setIssues] = useState<IssueBrief[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedIssue, setSelectedIssue] = useState<IssueBrief | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [flagType, setFlagType] = useState<string>("false");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAssigned = async () => {
    setLoading(true);
    setError("");
           try {
          const response = await fetch(`${API_BASE_URL}/authority/issues/${user.id}`);
          if (!response.ok) {
            throw new Error("Failed to fetch issues");
          }

          const data = await response.json();
          const formattedIssues = data.map((issue: any) => ({
            id: issue.id.toString(),
            issue_id:issue.issue_id || " ",
            title: issue.title,
            description: issue.description,
            category: issue.category || "General",
            status: issue.status,
            dateReported: issue.created_at || "",
            location: `${issue.address} , ${issue.latitude}, ${issue.longitude}`,
            priority: issue.priority || "medium",
            reportedBy:  "Unknown",
            assignedTo: issue.assigned_to_name || undefined,
          }));

          setIssues(formattedIssues);
        } catch (error) {
          console.error("Error fetching issues:", error);
        } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user || user.role !== "authority") return;
    fetchAssigned();
  }, [user]);

  const openFlagModal = (issue: IssueBrief) => {
    setSelectedIssue(issue);
    setFlagType("false");
    setNotes("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedIssue(null);
  };

  const submitFlag = async () => {
    if (!selectedIssue) return;
    setIsSubmitting(true);

    try {
      const body = {
        flagged_by_id: user?.id, 
        flag_type: flagType,
        notes:notes,
      };

      const res = await fetch(`${API_BASE_URL}/issues/${selectedIssue.issue_id}/flag`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.message || "Flagging failed");
      }

      setIssues(prev =>
        prev.map((it) =>
          it.issue_id === selectedIssue.issue_id ? { ...it, status: data.issue?.status || "flagged" } : it
        )
      );

      toast({
        title: "Issue flagged",
        description: data.message || "Issue flagged successfully",
      });

      closeModal();
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Failed to flag",
        description: err.message || "Could not flag issue",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Assigned Reports</h2>
          <Button onClick={() => fetchAssigned()}><RefreshCcw className="w-4 h-4 mr-2" />Refresh</Button>
        </div>

        {loading ? (
          <div className="p-6 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto" />
            <p className="mt-2 text-muted-foreground">Loading assigned reports...</p>
          </div>
        ) : error ? (
          <div className="p-4 bg-destructive/10 text-destructive rounded">{error}</div>
        ) : issues.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground">No reports assigned to you.</div>
        ) : (
          <div className="grid gap-4">
            {issues.map((issue) => (
              <Card key={issue.issue_id}>
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold">{issue.title}</h3>
                          <div className="text-xs text-muted-foreground mt-1">
                            {issue.category || "Uncategorized"} • {issue.location || "Unknown location"}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-muted-foreground">{issue.issue_id}</div>
                          <Badge className={`${getStatusClass(issue.status)} `} > {getStatusIcon(issue.status)} {issue.status}</Badge>
                        </div>
                      </div>

                      <p className="text-sm text-muted-foreground mt-3 line-clamp-3">{issue.description}</p>

                      <div className="flex gap-2 mt-4">
                        <Button variant="outline" onClick={() => openFlagModal(issue)}>Flag</Button>
                        <Button variant="ghost" onClick={() => {
                         window.location.href = `/track-issue?id=${issue.issue_id}`;
                        }}>
                          View
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">Reported on: {new Date(issue.dateReported).toLocaleDateString()}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Modal */}
        {isModalOpen && selectedIssue && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => { if (!isSubmitting) closeModal(); }}
            />
            <div className="relative w-full max-w-lg bg-background rounded-lg p-6 shadow-lg z-10">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold">Flag Issue — {selectedIssue.issue_id}</h3>
                  <p className="text-sm text-muted-foreground">{selectedIssue.title}</p>
                </div>
                <button className="p-1 rounded hover:bg-muted/20" onClick={closeModal} disabled={isSubmitting}>
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <label className="block">
                  <div className="text-sm mb-1">Flag Type</div>
                  <Select value={flagType} onValueChange={(v: string) => setFlagType(v)}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FLAG_TYPES.map(ft => (
                        <SelectItem key={ft.value} value={ft.value}>{ft.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>

                <label className="block">
                  <div className="text-sm mb-1">Notes (optional)</div>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Explain why you flagged this (evidence or comments)."
                    rows={4}
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 mt-4">
                <Button variant="ghost" onClick={closeModal} disabled={isSubmitting}>Cancel</Button>
                <Button onClick={submitFlag} disabled={isSubmitting}>
                  {isSubmitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Flagging...</> : "Flag Issue"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignedReports;
