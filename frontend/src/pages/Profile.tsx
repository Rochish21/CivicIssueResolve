import API_BASE_URL from "@/config";
import React, { useState,useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { 
  User, 
  Mail, 
  Phone, 
  Building2,
  Star,
  Trophy,
  Edit2,
  Save,
  X
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";


const Profile = () => {
  const { user,isLoading } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    department: user?.department || "",
    pincode:user?.pincode || "",
  });

  const handleSave = async () => {
    setIsEditing(true);
    try {
      const res = await fetch(API_BASE_URL + `/users/${user.id}/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Failed to edit");

      toast({
        title: "Profile updated successfully!",
      });
    } catch (err) {
      console.error(err);
    }
    finally{
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      department: user?.department || "",
      pincode:user?.pincode || "",
    });
    setIsEditing(false);
  };

  const [achievements, setAchievements] = useState([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [Loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const[user_info,setUserInfo]=useState<UserInfo | null>(null);

useEffect(() => {
  if (!user?.id) return; 

  const fetchUserStats = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(API_BASE_URL + `/users/${user.id}/profile`);
      if (!res.ok) throw new Error("Failed to fetch user stats");

      const data = await res.json();
      setUserInfo(data.user || null);
      setAchievements(data.achievements || []);
      setStats(data.stats || null);
    } catch (err: any) {
      console.error("Error fetching user stats:", err);
      setError(err.message || "Error loading stats");
    } finally {
      setLoading(false);
    }
  };
  setFormData({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      department: user?.department || "",
      pincode:user?.pincode || "",
    });

  fetchUserStats();
}, [user]); 

  console.log(user)

  const civicScorePercentage = (1000 - (user?.civicScore%1000))/10;

  if (isLoading || Loading || !user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground mb-2">Profile</h1>
          <p className="text-muted-foreground">
            Manage your account information and track your civic engagement
          </p>
        </div>

        {/* Profile Information */}
        <Card className="civic-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Personal Information
                </CardTitle>
                <CardDescription>
                  Update your account details and contact information
                </CardDescription>
              </div>
              {!isEditing ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit2 className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleSave}
                    className="civic-button-primary"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCancel}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  {isEditing ? (
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    />
                  ) : (
                    <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <span>{formData?.name}</span>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="email">Email Address</Label>
                    <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <span>{user_info?.email}</span>
                    </div>
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  {isEditing ? (
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="Optional"
                    />
                  ) : (
                    <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <span>{formData?.phone || "Not provided"}</span>
                    </div>
                  )}
                </div>

                {user_info?.role === "authority" && (
                  <div>
                    <Label htmlFor="department">Department</Label>
                      <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md">
                        <Building2 className="w-4 h-4 text-muted-foreground" />
                        <span>{formData?.department}</span>
                      </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <Label>Account Type</Label>
                  <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md">
                    <Badge variant="secondary" className="capitalize">
                      {user_info?.role}
                    </Badge>
                  </div>
                </div>

                <div>
                  <Label>Member Since</Label>
                  <div className="p-3 bg-muted/50 rounded-md">
                    <span>{
                    user.created_at}</span>
                  </div>
                </div>

                {user_info?.role === "citizen" && (
                  <div>
                    <Label>Civic Score</Label>
                    <div className="p-3 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-md">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-lg">{user_info.civic_score}</span>
                        <Star className="w-5 h-5 text-primary" />
                      </div>
                      <Progress value={civicScorePercentage} className="h-2" />
                      <p className="text-xs text-muted-foreground mt-1">
                        {civicScorePercentage*10} points to next level
                      </p>
                    </div>
                  </div>
                )}

                <div>
                  <Label htmlFor="pincode">Area Pincode</Label>
                  {isEditing ? (
                    <Input
                      id="picode"
                      value={formData?.pincode}
                      onChange={(e) => setFormData(prev => ({ ...prev, pincode: e.target.value }))}
                    />
                  ) : (
                    <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <span>{formData?.pincode}</span>
                    </div>
                  )}
                </div>

              </div>
            </div>
          </CardContent>
        </Card>

        {/* Citizen-specific sections */}
        {user?.role === "citizen" && stats &&(
          <>
            {/* Statistics */}
            <Card className="civic-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Your Impact
                </CardTitle>
                <CardDescription>
                  See how you're contributing to your community
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary mb-1">{stats.issuesReported}</div>
                    <div className="text-sm text-muted-foreground">Issues Reported</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-success mb-1">{stats.issuesResolved}</div>
                    <div className="text-sm text-muted-foreground">Issues Resolved</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-secondary mb-1">#{stats.communityRank}</div>
                    <div className="text-sm text-muted-foreground">Community Rank</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-foreground mb-1">{user_info.civic_score || 0}</div>
                    <div className="text-sm text-muted-foreground">Civic Score</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Achievements */}
            <Card className="civic-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Achievements
                </CardTitle>
                <CardDescription>
                  Unlock badges by participating in civic activities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {achievements.map((achievement, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border ${
                        achievement.earned
                          ? "bg-success/5 border-success/20"
                          : "bg-muted/30 border-border"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          achievement.earned
                            ? "bg-success text-success-foreground"
                            : "bg-muted text-muted-foreground"
                        }`}>
                          <Trophy className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <h3 className={`font-semibold ${
                            achievement.earned ? "text-foreground" : "text-muted-foreground"
                          }`}>
                            {achievement.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {achievement.description}
                          </p>
                        </div>
                        {achievement.earned && (
                          <Badge variant="secondary" className="bg-success/10 text-success">
                            Earned
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};

export default Profile;