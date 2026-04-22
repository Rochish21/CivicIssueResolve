 import {
  Clock,
  CheckCircle,
  CheckCircle2,
  AlertTriangle,
  Construction,
 } from"lucide-react";
 export function getStatusClass(status: string){
    switch (status.toLowerCase()) {
      case "flagged":
        return "status-badge-flagged";
      case "pending":
        return "status-badge-pending";
      case "verified":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "in_progress":
        return "bg-violet-100 text-violet-700 border-violet-200";
      case "resolved":
        return "status-badge-resolved";
      default:
        return "status-badge-progress";
    }
  };

    export function getStatusIcon(status: string){
      switch (status.toLowerCase()) {
        case "flagged":
          return <AlertTriangle className="w-4 h-4" />;
        case "pending":
          return <Clock className="w-4 h-4" />;
        case "verified":
          return <CheckCircle2 className="w-4 h-4" />;
        case "in_progress":
          return <Construction className="w-4 h-4" />;
        case "resolved":
          return <CheckCircle className="w-4 h-4" />;
        default:
          return <Clock className="w-4 h-4" />;
      }
    };

  export function getPriorityColor(priority: string){
    switch (priority.toLowerCase()) {
      case "high":
        return "text-destructive";
      case "medium":
        return "text-warning";
      case "low":
        return "text-success";
      default:
        return "text-muted-foreground";
    }
  };