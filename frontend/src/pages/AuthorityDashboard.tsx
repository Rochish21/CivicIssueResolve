import API_BASE_URL from "@/config";
import React, { useEffect,useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import {getStatusClass,getPriorityColor,getStatusIcon} from "@/contexts/getClasses" ;
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { 
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  MapPin,
  Calendar,
  Filter,
  Users,
  Loader2,
  BarChart3,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Issue {
  id: string;
  title: string;
  description: string;
  category: string;
  status: "pending" | "verified" | "in_progress" | "resolved";
  dateReported: string;
  location: string;
  lat:string,
  long:string,
  priority: "low" | "medium" | "high";
  reportedBy: string;
  assignedTo?: string;
  issue_id:string;
}

const AuthorityDashboard = () => {
   const { user,isLoading: authLoading  } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLoading,setIsLoading]=useState(false)
  const [filter, setFilter] = useState("all");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [comment, setComment] = useState("");

  useEffect(() => {
    setIsLoading(true)
    if (authLoading) return;
    if (!user || !user.id) return;
    if (authLoading) return;
    if (!user || !user.id) return;
      const fetchIssues = async () => {
        try {
          const response = await fetch(API_BASE_URL + `/authority/issues/${user.id}`);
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
            location: issue.address,
            lat:issue.latitude,
            long:issue.longitude,
            priority: issue.priority || "medium",
            reportedBy:  "Unknown",
            assignedTo: issue.assigned_to_name || undefined,
          }));

          setIssues(formattedIssues);
        } catch (error) {
          console.error("Error fetching issues:", error);
        }
        finally{
        setIsLoading(false)
      }
      };

      fetchIssues();
    }, [user]);

    const handleViewDetails = (issueId: string) => {
      navigate(`/track-issue?id=${issueId}`);
    };

    const handleAddComment = (issueId: string) => {
      setSelectedIssueId(issueId);
      setShowCommentBox(true);
    };

  const handleSubmitComment = async (issueId: string, comment: string) => {
    setIsLoading(true)
    if (authLoading) return;
    if (!user || !user.id) return;
    try {
      const res = await fetch(API_BASE_URL + `/issues/${issueId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: comment, user_id: user.id }),
      });

      if (!res.ok) throw new Error("Failed to post comment");

      toast({
        title: "Comment added successfully!",
        description: `Your comment was added to issue ${issueId}`,
      });

      setShowCommentBox(false);
      setComment("");
    } catch (err) {
      console.error(err);
    }
    finally{
        setIsLoading(false)
      }
  };


  const handleStatusUpdate = async (issueId: string, newStatus: string) => {
    if (authLoading) return;
    if (!user || !user.id) return;
    setIsLoading(true)
    setIssues(prev => 
      prev.map(issue => 
        issue.issue_id === issueId 
          ? { ...issue, status: newStatus as Issue['status'] }
          : issue
      )
    );
    try {
    const response = await fetch(API_BASE_URL + `/issues/${issueId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({'status':newStatus}),
    });

    if (!response.ok) {
      toast({
      title: "Status NOT updated",
      description: `API error`,
      });
    }
    toast({
      title: "Status Updated",
      description: `Issue ${issueId} has been updated to ${newStatus.replace('_', ' ')}.`,
    });
  } catch (error) {
    toast({
      title: "Status NOT updated",
      description: `DataBase error`,
    });
    console.error(error);
  }
  finally{
        setIsLoading(false)
      }
  };



  const filteredIssues = filter === "all" ? issues : issues.filter(issue => issue.status === filter);

  const stats = {
    total: issues.length,
    pending: issues.filter(i => i.status === "pending").length,
    inProgress: issues.filter(i => i.status === "in_progress").length,
    resolved: issues.filter(i => i.status === "resolved").length,
    verified: issues.filter(i => i.status === "verified").length,
  };
   if(authLoading || isLoading){
    return(
    <Loader2 className="w-10 h-10 animate-spin mx-auto" />
    )
  }
  if (!user) {
    return (
      <div className="py-12 text-center">
        <p className="text-lg">You must be logged in to view this dashboard.</p>
        <Button onClick={() => navigate("/login")} className="mt-4">Go to Login</Button>
      </div>
    );
  }
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Authority Dashboard
        </h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.name} from {user?.department}. Manage and resolve civic issues efficiently.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <Card className="civic-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Issues</p>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="civic-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-warning">{stats.pending}</p>
              </div>
              <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        
        <Card className="civic-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Verified</p>
                <p className="text-2xl font-bold text-foreground">{stats.verified}</p>
              </div>
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-secondary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="civic-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold text-primary">{stats.inProgress}</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="civic-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Resolved</p>
                <p className="text-2xl font-bold text-success">{stats.resolved}</p>
              </div>
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Issues Management */}
      <Card className="civic-card">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Assigned Issues
              </CardTitle>
              <CardDescription>
                Manage and track the progress of civic issues in your department
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Issues</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredIssues.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Issues Found</h3>
              <p className="text-muted-foreground">
                {filter === "all" 
                  ? "No issues have been assigned to your department yet."
                  : `No ${filter.replace('_', ' ')} issues found.`
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredIssues.map((issue) => (
                <div
                  key={issue.issue_id}
                  className="flex flex-col p-6 border border-border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-foreground text-lg">{issue.title}</h3>
                        <Badge variant="outline" className={getStatusClass(issue.status)}>
                          {getStatusIcon(issue.status)}
                          <span className="ml-1 capitalize">{issue.status.replace("_", " ")}</span>
                        </Badge>
                        <Badge variant="outline" className={`${getPriorityColor(issue.priority)} border-current`}>
                          {issue.priority.toUpperCase()}
                        </Badge>
                      </div>
                      
                      <p className="text-muted-foreground mb-3 leading-relaxed">
                        {issue.description}
                      </p>
                      
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          <Link to={`/nav/${issue.lat}/${issue.long}`} style={{color:"blue"}}>
                            {issue.location}
                          </Link>
                          
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Reported {new Date(issue.dateReported).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          By {issue.reportedBy}
                        </span>
                        {issue.assignedTo && (
                          <span className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            Assigned to {issue.assignedTo}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-2 min-w-0 lg:min-w-[200px]">
                      <Select
                        value={issue.status}
                        onValueChange={(value) => handleStatusUpdate(issue.issue_id, value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending Review</SelectItem>
                          <SelectItem value="verified">Verified</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="resolved">Resolved</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => handleViewDetails(issue.issue_id)}>
                          View Details
                        </Button>
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => handleAddComment(issue.issue_id)}>
                          Add Comment
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
                 ))}
            </div>
          )}
          {showCommentBox && selectedIssueId && (
                  <div className="mt-3 border rounded-lg p-3 bg-muted/50">
                    <textarea
                      className="w-full p-2 border rounded-md"
                      placeholder="Write your comment..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />

                    <div className="flex justify-end gap-2 mt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowCommentBox(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        className="civic-button-primary"
                        onClick={()=>handleSubmitComment(selectedIssueId,comment)}
                      >
                        Submit
                      </Button>
                    </div>
                  </div>
                )}
    
        </CardContent>
      </Card>
      
    </div>
  );
};

export default AuthorityDashboard;