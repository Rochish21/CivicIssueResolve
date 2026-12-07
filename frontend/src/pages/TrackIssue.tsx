import API_BASE_URL, { getIssueImageUrl } from "@/config";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {getStatusClass,getPriorityColor,getStatusIcon} from "@/contexts/getClasses" ;
import { useSearchParams } from "react-router-dom";
import { useEffect } from "react";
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

interface IssueDetails {
  id: string;
  title: string;
  description: string;
  category: string;
  status: "submitted" | "verified" | "in_progress" | "resolved";
  dateReported: string;
  dateUpdated: string;
  location: string;
  priority: "low" | "medium" | "high";
  reportedBy: string;
  assignedTo?: string;
  estimatedResolution?: string;
  updates: Array<{
    date: string;
    content: string;
  }>;
  no_of_comments: number;
  image_url:string;
}

const TrackIssue = () => {
  const [issueId, setIssueId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [issue, setIssue] = useState<IssueDetails | null>(null);
  const [error, setError] = useState("");
  const[showComments,setShowComments]=useState(false)
  const [searchParams] = useSearchParams();
  const issueParam = searchParams.get("id");

  useEffect(() => {
    if (issueParam) {
      setIssueId(issueParam);
      fetchIssueDetails(issueParam);
    }
  }, [issueParam]);

 const fetchIssueDetails = async (id: string) => {
  setIsLoading(true);
  setError("");
  setIssue(null);

  try {
    const response = await fetch(`${API_BASE_URL}/track/issues/${id}`);

    if (!response.ok) {
      throw new Error("Issue not found or failed to fetch");
    }

    const data = await response.json();

    const formattedIssue: IssueDetails = {
      id: data.issue_id?.toString(),
      title: data.title || "Untitled Issue",
      description: data.description || "No description available.",
      category: data.category || "General",
      status: data.status || "open",
      dateReported: data.date_reported || data.created_at || "",
      dateUpdated: data.date_updated || data.updated_at || "",
      location:
        data['address']+','+data['latitude']+','+data['longitude']||"unknown",
      priority: data.priority || "medium",
      reportedBy: data.reported_by || "Anonymous",
      assignedTo: data.assigned_to.join(",") || "Unassigned",
      estimatedResolution: data.estimated_resolution || "Not specified",
      no_of_comments: data.comments?.length || 0,
      updates: data.comments || [],
      image_url:data.image_url,
    };

    setIssue(formattedIssue);
  } catch (err) {
    console.error("Error fetching issue:", err);
    setError(err.message || "Error fetching issue details");
  } finally {
    setIsLoading(false);
  }
};
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueId.trim()) {
      setError("Please enter an Issue ID");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (issueId) {
          fetchIssueDetails(issueId)
      } else {
        setError("Issue not found. Please check the Issue ID and try again.");
        setIssue(null);
      }
    } catch (err) {
      setError("Failed to fetch issue details. Please try again.");
      setIssue(null);
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-foreground mb-2">Track Your Issue</h1>
          <p className="text-muted-foreground">
            Enter your Issue ID to see the current status and progress of your civic report.
          </p>
        </div>

        {/* Search Form */}
        <Card className="civic-card mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5" />
              Issue Lookup
            </CardTitle>
            <CardDescription>
              Enter the Issue ID you received when you submitted your report
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex gap-2">
                <div className="flex-1">
                  <Label htmlFor="issueId" className="sr-only">Issue ID</Label>
                  <Input
                    id="issueId"
                    placeholder="Enter Issue ID (e.g., ISS-001)"
                    value={issueId}
                    onChange={(e) => setIssueId(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
                <Button
                  type="submit"
                  className="civic-button-primary"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Search className="w-4 h-4 mr-2 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 mr-2" />
                      Track Issue
                    </>
                  )}
                </Button>
              </div>

              <p className="text-sm text-muted-foreground">
                Don't have your Issue ID? Check your email confirmation or visit your dashboard.
              </p>
            </form>
          </CardContent>
        </Card>

        {/* Issue Details */}
        {issue && (
          <div className="space-y-6">
            {/* Issue Header */}
            <Card className="civic-card">
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle className="text-2xl">{issue.title}</CardTitle>
                      <Badge variant="outline" className={getStatusClass(issue.status)}>
                        {getStatusIcon(issue.status)}
                        <span className="ml-1 capitalize">{issue.status.replace("_", " ")}</span>
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {issue.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Reported {new Date(issue.dateReported).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        By {issue.reportedBy}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 min-w-0 md:min-w-[200px]">
                    <Badge variant="outline" className={`${getPriorityColor(issue.priority)} justify-center`}>
                      {issue.priority.toUpperCase()} PRIORITY
                    </Badge>
                    <div className="text-sm text-muted-foreground text-center">
                      Issue ID: <span className="font-mono font-medium">{issue.id}</span>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Description</h3>
                    <p className="text-muted-foreground leading-relaxed">{issue.description}</p>
                  </div>
                   {/* Image Preview */}
                  {issue.image_url ? (
                    <div className="mt-4">
                      <h3 className="font-semibold text-foreground mb-2">Attached Image</h3>
                      <img
                        src={getIssueImageUrl(issue.image_url)}
                        className="w-32 h-32 rounded-xl border border-border  object-cover cursor-pointer transition-transform hover:scale-[1.02]"
                        onClick={() => window.open(getIssueImageUrl(issue.image_url), "_blank")}
                        onError={(e) => (e.currentTarget.src = "/placeholder.jpg")}
                        alt={issue.title}
                      />
                    </div>
                  ) : (
                    <div className="mt-4 p-4 border border-dashed rounded-lg text-center text-muted-foreground">
                      <p>No image attached for this issue.</p>
                    </div>
                  )}
                                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-border">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Category</p>
                      <p className="text-foreground">{issue.category}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Assigned To</p>
                      <p className="text-foreground">{issue.assignedTo || "Not yet assigned"}</p>
                    </div>
                    {issue.estimatedResolution && (
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Estimated Resolution</p>
                        <p className="text-foreground">{new Date(issue.estimatedResolution).toLocaleDateString()}</p>
                      </div>
                    )}
                    {/* <div>
                      <p className="text-sm font-medium text-muted-foreground">Last Updated</p>
                      <p className="text-foreground">{new Date(issue.dateUpdated).toLocaleDateString()}</p>
                    </div> */}
                  </div>

                  <div className="flex items-center gap-4 pt-4 border-t border-border">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Button variant="outline" size="sm" onClick={() => setShowComments(prev => !prev)}>
                        <MessageSquare className="w-4 h-4" />
                        <span>{issue.no_of_comments} comments</span>
                      </Button>
                    </div>
                  </div>
                  {showComments && (
                        <div className="mt-4 p-4 border rounded-lg bg-muted/30">
                          {issue.updates.length > 0 ? (
                            <ul className="space-y-3">
                              {issue.updates.map((comment, index) => (
                                <li key={index} className="border-b pb-2">
                                  <MessageSquare className="w-4 h-4" />
                                  <p className="text-sm text-foreground">
                                    {comment.content || "No content"}
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {comment.date
                                      ? new Date(comment.date).toLocaleDateString()
                                      : "Unknown date"}
                                  </p>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-muted-foreground text-sm">No comments yet.</p>
                          )}
                        </div>
                      )}
                </div>
              </CardContent>
            </Card>

            {/* Status Timeline */}
            {/* <Card className="civic-card">
              <CardHeader>
                <CardTitle>Progress Timeline</CardTitle>
                <CardDescription>
                  Track the progress and updates on your issue
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {issue.updates.map((update, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          index === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        }`}>
                          {getStatusIcon(.status)}
                        </div>
                        {index < issue.updates.length - 1 && (
                          <div className="w-px h-12 bg-border mt-2"></div>
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-foreground">{update.status}</h3>
                          <span className="text-sm text-muted-foreground">
                            {new Date(update.date).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-muted-foreground text-sm leading-relaxed mb-2">
                          {update.comment}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Updated by {update.author}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card> */}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackIssue;