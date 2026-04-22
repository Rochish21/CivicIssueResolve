import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getPriorityColor } from "@/contexts/getClasses";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { useSearchParams } from "react-router-dom";
import {Link} from "react-router-dom"
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Search, 
  MapPin, 
  Calendar, 
  User, 
  Clock,
  CheckCircle,
  AlertTriangle,
  MessageSquare,
  Eye,
  ThumbsUp
} from "lucide-react";


type IssueItem = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: "submitted" | "verified" | "in_progress" | "resolved";
  created_at: string;
  address: string;
  latitude:string;
  longitude:string;
  priority: "low" | "medium" | "high";
  handling_id:string;
  created_by: string;
  assigned_to: string;
  image_url:string;
  flag_type:string;
  notes:string;
};

const AssignedReports = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [issues, setIssues] = useState<IssueItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [reassignModal, setReassignModal] = useState<{open:boolean, issue?: IssueItem}>({open:false});
  const [authorities, setAuthorities] = useState<any[]>([]);
  const [selectedAssignee, setSelectedAssignee] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user?.id) return;
    fetchAssigned();
    if (user && (user.role === "authority")) {
      fetchAuthorities();
    }
  }, [user]);

  const fetchAssigned = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:5000/api/headAuthority/reports`);
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      setIssues(data.issues || []);
    } catch (err:any) {
      console.error(err);
      toast({ title: "Error", description: err.message || "Failed to load assigned issues", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const fetchAuthorities = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:5000/api/authorities`); 
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setAuthorities(data.data || []);
    } catch (err) {
      console.warn("Could not load authorities", err);
    }
  };

  const doAction = async (issue: IssueItem, action: "accept"|"reject"|"reassign", extra?: any) => {
    setSubmitting(true);
    try {
      const payload: any = {
        action:action,
        performed_by_id: user.id,
      };
      if (action === "reassign") {
        payload.reassigned_to_id = extra?.reassigned_to_id;
        payload.present_id=issue.handling_id;
        payload.notes = extra?.notes || "";
      } else {
        payload.notes = extra?.notes || "";
      }

      const res = await fetch(`http://127.0.0.1:5000/api/${issue.issue_id}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || "Action failed");

      setIssues(prev => prev.map(it => it.id === issue.id ? {...it, status: data.issue.status, } : it));
      toast({ title: "Success", description: data.message || "Action performed" });
      setReassignModal({open:false});
    } catch (err:any) {
      console.error(err);
      toast({ title: "Failed", description: err.message || "Could not perform action", variant: "destructive" });
    } finally {
      setSubmitting(false);
      navigate("/reports")
    }
  };

  console.log(issues)
  if (!user) return <p>Please login</p>;

 return (
    <>
      <div className="container mx-auto px-4 py-8">
        <h2 className="text-2xl font-semibold mb-4">Assigned Reports</h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <>
            {issues.length === 0 && <p>No reports assigned to you.</p>}

            <div className="grid gap-4">
              {issues.map((issue) => (
                <Card key={issue.id}>
                  {/* HEADER */}
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>
                        {issue.title}
                        <small className="text-sm text-muted-foreground"> ({issue.issue_id ?? issue.id})</small>
                      </span>
                      <span className="text-sm">{issue.status}</span>
                      
                      <span className="text-sm">Reported problem: {issue.flag_type}</span>
                      
                    </CardTitle>

                    {/* EXTRA INFO */}
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mt-2">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <Link to={`/nav/${issue.latitude}/${issue.longitude}`} style={{color:'blue'}}>
                          {issue.address}
                        </Link>
                        
                      </span>

                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Reported {new Date(issue.created_at || "").toLocaleDateString()}
                      </span>

                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        By {issue.created_by || "Anonymous"}
                      </span>
                    </div>
                  </CardHeader>

                  {/* CONTENT */}
                  <CardContent>
                    {/* Priority + ID */}
                    <div className="flex flex-col gap-2 min-w-0 md:min-w-[200px] mb-4">
                      <Badge variant="outline" className={`${getPriorityColor(issue.priority)} justify-center`}>
                        {issue.priority?.toUpperCase() ?? "MEDIUM"} PRIORITY
                      </Badge>

                      <div className="text-sm text-muted-foreground text-center">
                        Issue ID:
                        <span className="font-mono font-medium ml-1">{issue.issue_id ?? issue.id}</span>
                      </div>
                    </div>

                    {/* Description */}
                    <div className="mb-4">
                      <h3 className="font-semibold text-foreground mb-2">Description</h3>
                      <p className="text-muted-foreground leading-relaxed">{issue.description}</p>
                    </div>

                    {/* Image */}
                    {issue.image_url ? (
                      <div className="mt-4">
                        <h3 className="font-semibold text-foreground mb-2">Attached Image</h3>
                        <img
                          src={`http://127.0.0.1:5000/api/uploads/${issue.image_url}`}
                          className="w-32 h-32 rounded-xl border object-cover hover:scale-[1.02] cursor-pointer"
                          onClick={() => window.open(`http://127.0.0.1:5000/api/uploads/${issue.image_url}`, "_blank")}
                          alt={issue.title}
                        />
                      </div>
                    ) : (
                      <div className="mt-4 p-4 border border-dashed rounded-lg text-center text-muted-foreground">
                        <p>No image attached for this issue.</p>
                      </div>
                    )}

                    {/* Footer Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-border">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Category</p>
                        <p className="text-foreground">{issue.category}</p>
                      </div>

                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Assigned To</p>
                        <p className="text-foreground">{issue.assigned_to.length > 0 ? issue.assigned_to.join(", "): "Not yet assigned"}</p>
                      </div>

                      <div className="col-span-2">
                        <p className="text-sm font-medium text-muted-foreground">Notes</p>
                        <p className="mb-2">{issue.notes}</p>
                      </div>

                      <div className="flex gap-2 col-span-2">
                        <Button onClick={() => doAction(issue, "accept")} disabled={submitting}>
                          Verify Report
                        </Button>

                        <Button variant="outline" onClick={() => doAction(issue, "reject")} disabled={submitting}>
                          Reject Report
                        </Button>

                        {user?.role === "authority" && (
                          <Button variant="ghost" onClick={() => setReassignModal({ open: true, issue })}>
                            Reassign
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Reassign modal (simple) - placed inside returned JSX */}
      {reassignModal.open && reassignModal.issue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white p-6 rounded w-full max-w-md">
            <h3 className="text-lg font-semibold mb-3">Reassign {reassignModal.issue.issue_id ?? reassignModal.issue.id}</h3>
            <p className="mb-2 text-sm text-muted-foreground">{reassignModal.issue.title}</p>

            <label className="block text-sm mb-1">Select authority</label>
            <select
              className="block w-full p-2 border mb-3"
              value={selectedAssignee ?? ""}
              onChange={(e) => setSelectedAssignee(Number(e.target.value))}
            >
              <option value="">-- choose one --</option>
              {authorities.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.username} — {a.position}
                </option>
              ))}
            </select>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setReassignModal({ open: false })}>
                Cancel
              </Button>
              <Button onClick={() => doAction(reassignModal.issue!, "reassign", { reassigned_to_id: selectedAssignee })} disabled={!selectedAssignee || submitting}>
                Reassign
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AssignedReports;
