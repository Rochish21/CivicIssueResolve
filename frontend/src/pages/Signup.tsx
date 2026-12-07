import API_BASE_URL from "@/config";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { MapPin, Loader2, Eye, EyeOff, User, Phone, Building2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Signup = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "citizen" as UserRole,
    aadhar:"",
    pincode:"",
    position:"",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [phone, setPhone] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const { signup, isLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.name || !formData.email || !formData.password || !formData.aadhar || !formData.phone || !formData.pincode) {
      return "Please fill in all required fields";
    }
    
    if (formData.password !== formData.confirmPassword) {
      return "Passwords do not match";
    }
    
    if (formData.password.length < 6) {
      return "Password must be at least 6 characters long";
    }

    if (formData.aadhar.length != 12) {
      return "Aadhar number must be 12 characters long";
    }
    if (formData.pincode.length != 6) {
      return "Pincode must be 6 characters long";
    }
    
    if ((formData.role === "authority" || formData.role === "head_authority") && !formData.position) {
      return "Department is required for authority accounts";
    }
    
    return null;
  };

  const sendOtp = async (target: string, method: "email" | "sms") => {
    try {
      const res = await fetch(API_BASE_URL + "/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target, method }),
      });

      const data = await res.json();
      if (res.ok) {
        setOtpSent(true);
        alert("OTP sent successfully!");
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error("Error sending OTP:", err);
    }
  };

  const verifyOtp = async (target: string, otp: string,method:"email" | "sms") => {
    try {
      const res = await fetch(API_BASE_URL + "/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target, otp,method }),
      });

      const data = await res.json();
      if (res.ok) {
        if(method=="email"){
        setIsEmailVerified(true);
        }
        else{
          setIsPhoneVerified(true);
        }
        alert("OTP verified successfully!");
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error("Error verifying OTP:", err);
    }
  };



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const success = await signup({
      name: formData.name,
      email: formData.email,
      phone: formData.phone ,
      password: formData.password,
      role: formData.role,
      aadhar:formData.aadhar,
      pincode:formData.pincode,
      position:formData.position,
    });

    if (success) {
      toast({
        title: "Account Created Successfully!",
        description: `Welcome to CivicReport! Redirecting to your ${formData.role} dashboard.`,
      });
      
      setTimeout(() => {
       navigate(formData.role === "citizen"
                ? "/citizen-dashboard"
                : "/authority-dashboard");
      }, 1000);
    } else {
      setError("Failed to create account. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-light via-background to-secondary-light p-4">
      <Card className="w-full max-w-md civic-card">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center">
              <MapPin className="w-6 h-6 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Join CivicReport</CardTitle>
          <CardDescription>
            Create your account to start reporting issues and making your community better
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="role">Account Type</Label>
              <Select 
                value={formData.role} 
                onValueChange={(value: UserRole) => handleInputChange("role", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="citizen">Citizen</SelectItem>
                  <SelectItem value="authority">Authority</SelectItem>
                  <SelectItem value="head_authority">Head Authority</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {formData.role === "citizen" 
                  ? "For reporting and tracking civic issues"
                  : "For managing and resolving civic issues"
                }
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="name"
                  type="text"
                  placeholder="Your full name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={formData.email}
                  onChange={(e) =>{ handleInputChange("email", e.target.value);setEmail(e.target.value);}}
                />
              </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number*</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Only Indian phone numbers are accepted"
                  value={formData.phone}
                  onChange={(e) =>{ handleInputChange("phone", e.target.value); setPhone(e.target.value);}}
                  className="pl-10"
                />
              </div>
          </div>


           <div className="space-y-2">
              <Label htmlFor="aadhar">Aadhaar Number*</Label>
              <div className="relative">
                <Input
                  id="aadhar"
                  type="text"
                  inputMode="numeric"
                  maxLength={12}
                  pattern="\d{12}"
                  placeholder="Enter your 12-digit Aadhaar number"
                  value={formData.aadhar || ""}
                  onChange={(e) => handleInputChange("aadhar", e.target.value.replace(/\D/g, ""))} 
                  className="pl-10 tracking-widest"
                />
              </div>
           </div>


            {(formData.role === "authority" || formData.role==="head_authority") && (
              <div className="space-y-2">
                            <Label htmlFor="position">Position*</Label>
                            <Select value={formData.position} onValueChange={(value: UserRole) => handleInputChange("position",value)}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Municipality Authority">Municipality Authority</SelectItem>
                                <SelectItem value="MRO">Mandal Road Authority Officer</SelectItem>
                                <SelectItem value="Traffic Inspector">Traffic Police Inspector</SelectItem>
                                <SelectItem value="Electric Line Inspector">Electric Line Inspector</SelectItem>
                                <SelectItem value="Head Authority">Head Authority</SelectItem>
                              </SelectContent>
                            </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="pincode">Pincode*</Label>
              <div className="relative">
                <Input
                  id="pincode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  pattern="\d{6}"
                  placeholder="Enter your 6-digit pincode"
                  value={formData.pincode || ""}
                  onChange={(e) =>
                    handleInputChange("pincode", e.target.value.replace(/\D/g, ""))
                  }
                  className="pl-3 tracking-widest"
                />
              </div>
            </div>


            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a secure password"
                  value={formData.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password *</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full civic-button-primary"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </Button>

            <div className="text-center pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link to="/login" className="text-primary hover:underline font-medium">
                  Sign in here
                </Link>
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Signup;