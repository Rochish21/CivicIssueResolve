import API_BASE_URL from "@/config";
import React, { useState ,useEffect} from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {getStatusClass,getPriorityColor,getStatusIcon} from "@/contexts/getClasses" ;
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { 
  Plus,
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  MapPin,
  Calendar,
  Loader2,
  Star
} from "lucide-react";

interface Issue {
  id: string;
  issue_id:string;
  title: string;
  category: string;
  status: "pending" | "in_progress" | "resolved";
  dateReported: string;
  location: string;
  lat:string,
  long:string,
  priority: "low" | "medium" | "high";
}

const CitizenDashboard = () => {
  const { user } = useAuth();
  const [isLoading,setIsLoading]=useState(false)
  
  const [issues, setIssues] = useState<Issue[]>([]);
  useEffect(() => {
    setIsLoading(true)
    if (!user || !user.id) return;
    const fetchIssues = async () => {
      try {
        const response = await fetch(API_BASE_URL + `/issues/${user.id}`);
        if (!response.ok) {
          throw new Error("Failed to fetch issues");
        }

        const data = await response.json();
        const formattedIssues = data.map((issue: any) => ({
          id: issue.id.toString(),
          title: issue.title,
          category: issue.category || "General",
          status: issue.status || "pending",
          dateReported: issue.created_at || "",
          location:
            `${issue.address}`,
          lat:issue.latitude,
          long:issue.longitude,
          priority: issue.priority || "medium",
          issue_id:issue.issue_id || "",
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


  const resolvedIssues = issues.filter(issue => issue.status === "resolved").length;
  const pendingIssues = issues.filter(issue => issue.status === "pending").length;
  const inProgressIssues = issues.filter(issue => issue.status === "in_progress").length;

  if(isLoading){
    return(
    <Loader2 className="w-10 h-10 animate-spin mx-auto" />
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-muted-foreground">
          Track your reported issues and continue making your community better.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="civic-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Civic Score</p>
                <p className="text-2xl font-bold text-foreground">{user?.civicScore || 0}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-lg flex items-center justify-center">
                <Star className="w-6 h-6 text-primary" />
              </div>
            </div>
            <Progress value={(user?.civicScore || 0) / 10} className="mt-3" />
          </CardContent>
        </Card>

        <Card className="civic-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Issues</p>
                <p className="text-2xl font-bold text-foreground">{issues.length}</p>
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
                <p className="text-sm font-medium text-muted-foreground">Resolved</p>
                <p className="text-2xl font-bold text-success">{resolvedIssues}</p>
              </div>
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="civic-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold text-primary">{inProgressIssues}</p>
              </div>
              <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-foreground mb-4">Quick Actions</h2>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to="/report-issue">
            <Button className="civic-button-primary w-full sm:w-auto">
              <Plus className="w-5 h-5 mr-2" />
              Report New Issue
            </Button>
          </Link>
          <Link to="/track-issue">
            <Button variant="outline" className="civic-button-secondary w-full sm:w-auto">
              <FileText className="w-5 h-5 mr-2" />
              Track Issue
            </Button>
          </Link>
        </div>
      </div>

      {/* My Issues */}
      <Card className="civic-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            My Reported Issues
          </CardTitle>
          <CardDescription>
            Track the status and progress of your civic reports
          </CardDescription>
        </CardHeader>
        <CardContent>
          {issues.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Issues Reported Yet</h3>
              <p className="text-muted-foreground mb-6">
                Start making a difference by reporting your first civic issue.
              </p>
              <Link to="/report-issue">
                <Button className="civic-button-primary">
                  <Plus className="w-5 h-5 mr-2" />
                  Report Your First Issue
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {issues.map((issue) => (
                <div
                  key={issue.id}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-foreground">{issue.title}</h3>
                      <Badge variant="outline" className={getStatusClass(issue.status)}>
                        {getStatusIcon(issue.status)}
                        <span className="ml-1 capitalize">{issue.status.replace("_", " ")}</span>
                      </Badge>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <Link to={`/nav/${issue.lat}/${issue.long}`} style={{color:"blue"}}> 
                          {issue.location}
                        </Link>
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(issue.dateReported).toLocaleDateString()}
                      </span>
                      <span className={`flex items-center gap-1 ${getPriorityColor(issue.priority)}`}>
                        <AlertTriangle className="w-3 h-3" />
                        {issue.priority} priority
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{issue.category}</p>
                  </div>
                  <div className="flex items-center gap-2 mt-4 md:mt-0">
                    <Link to={`/track-issue?id=${issue.issue_id}`}>
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CitizenDashboard;