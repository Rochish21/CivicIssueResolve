import API_BASE_URL from "@/config";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/contexts/AuthContext";
import { 
  MapPin, 
  Camera, 
  FileText, 
  AlertTriangle,
  Loader2,
  Upload,
  X
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const ReportIssue = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: [] as string[],
    location: "",
    priority: "medium" as "low" | "medium" | "high",
  });
  const [images, setImages] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isPredicting, setIsPredicting] = useState(false);
  const [confidence,setConfidence]=useState(0);


  const categories = [ 
    'Damaged Road Issues',
    'Pothole Issues',
    'Illegal Parking Issues',
    'Broken Street Lights',
    'Fallen trees', 
    'Littering/Garbage on Public Places',
    'Vandalism Issues',
    'Water Logging',
    'Damaged Electric wires and poles',
    'Other',
  ];

  const [imageFile, setImageFile] = useState<File | null>(null);

const handleImageUpload = async (file: File) => {
  setImages([file]);
  setImageFile(file);

  const formData = new FormData();
  formData.append("image", file);
  setFormData((prev) => ({
        ...prev,
        title: '',
        description: '',
        category: [] as string[],
      }));
  setIsPredicting(true); 
  try {
    const res = await fetch(API_BASE_URL + "/issues/predict", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (res.ok) {
      setFormData((prev) => ({
        ...prev,
        title: data.title || prev.title,
        description: data.description || prev.description,
        category: data.category || prev.category,
      }));
    setConfidence(data.ml_confidence)
    } else {
      console.error(data.error);
    }
  } catch (err) {
    console.error("Prediction failed", err);
  }
  finally{
    setIsPredicting(false);
  }
};


  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setFormData(prev => ({
            ...prev,
            location: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
          }));
          toast({
            title: "Location Added",
            description: "Current location has been added to your report.",
          });
        },
        (error) => {
          toast({
            title: "Location Error",
            description: "Unable to get your location. Please enter manually.",
            variant: "destructive",
          });
        }
      );
    } else {
      toast({
        title: "Location Not Supported",
        description: "Geolocation is not supported by your browser.",
        variant: "destructive",
      });
    }
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      return "Title is required";
    }
    if (!formData.description.trim()) {
      return "Description is required";
    }
    if (!formData.location.trim()) {
      return "Location is required";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    setError("");
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }
    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("title", formData.title);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("location", formData.location);
      formDataToSend.append("created_by_id", user.id);
      formDataToSend.append("category", formData.category.join(", "));
      formDataToSend.append("confidence",confidence.toString());

      if (imageFile) {
        formDataToSend.append("image", imageFile);
      }

      const response = await fetch(API_BASE_URL + "/issues", {
        method: "POST",
        body: formDataToSend,
      });

      if (!response.ok) {
        throw new Error("Failed to submit issue");
      }

      const data = await response.json();
      console.log("Issue submitted:", data);

      toast({
        title: "Issue Reported Successfully!",
        description: `Your issue has been submitted successfully Your Tracking ID is ${data.issue_id}.`,
      });

      navigate(`/track-issue?id=${data.issue_id}`);
    } catch (error) {
      setError("Failed to submit issue. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };


  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-16">
        <Card className="max-w-md mx-auto civic-card">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="w-12 h-12 text-warning mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">Login Required</h2>
            <p className="text-muted-foreground mb-6">
              You need to be logged in to report issues.
            </p>
            <Button onClick={() => navigate("/login")} className="civic-button-primary">
              Login to Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-foreground mb-2">Report a Civic Issue</h1>
          <p className="text-muted-foreground">
            Help improve your community by reporting issues that need attention from local authorities.
          </p>
        </div>

        <Card className="civic-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Issue Details
            </CardTitle>
            <CardDescription>
              Provide clear and detailed information to help authorities address the issue quickly.
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Image Upload */}
              <div className="space-y-2">
                <Label htmlFor="images">Photos</Label>
                <div className="border-2 border-dashed border-border rounded-lg p-6">
                  <div className="text-center">
                    <Camera className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground mb-2">
                      Add photos to help illustrate the issue (1 image only)
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => document.getElementById('image-upload')?.click()}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Choose Images
                    </Button>
                   <input
                      id="image-upload"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file);
                      }}
                      className="hidden"
                    />
                  </div>

                  {images.length > 0 && (
                    <div className="mt-4">
                      <div className="relative inline-block">
                        <img
                          src={URL.createObjectURL(images[0])}
                          alt="Uploaded preview"
                          className="w-32 h-32 object-cover rounded border"
                        />
                        <button
                          type="button"
                          onClick={() => setImages([])}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center text-xs hover:bg-destructive/90"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>


              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Issue Title *</Label>
                <Input
                  id="title"
                  placeholder="Brief, descriptive title (e.g., 'Large pothole on Main Street')"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  required
                />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category">Categories *</Label>
                <div className="border rounded-lg p-2 bg-background">
                  <div className="max-h-40 overflow-y-auto space-y-1">
                    {categories.map((category) => (
                      <label
                        key={category}
                        className="flex items-center gap-2 cursor-pointer hover:bg-accent/30 p-2 rounded-md"
                      >
                        <input
                          type="checkbox"
                          checked={formData.category.includes(category)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              handleInputChange("category", [
                                ...formData.category,
                                category,
                              ]);
                            } else {
                              handleInputChange(
                                "category",
                                formData.category.filter((c: string) => c !== category)
                              );
                            }
                          }}
                        />
                        <span>{category}</span>
                      </label>
                    ))}
                  </div>
                </div>
                {formData.category.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Selected: {formData.category.join(", ")}
                  </p>
                )}
              </div>

              {/* Priority */}
              {/* <div className="space-y-2">
                <Label htmlFor="priority">Priority Level</Label>
                <Select value={formData.priority} onValueChange={(value: any) => handleInputChange("priority", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low - Minor inconvenience</SelectItem>
                    <SelectItem value="medium">Medium - Moderate concern</SelectItem>
                    <SelectItem value="high">High - Safety hazard or urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div> */}

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Detailed Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Provide detailed information about the issue, including what you observed, when it occurred, and any relevant context..."
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  rows={4}
                  required
                />
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label htmlFor="location">Location *</Label>
                <div className="flex gap-2">
                  <Input
                    id="location"
                    placeholder="Street address, intersection, or landmark"
                    value={formData.location}
                    onChange={(e) => handleInputChange("location", e.target.value)}
                    required
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={getCurrentLocation}
                    className="shrink-0"
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    Use Current
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Be as specific as possible to help authorities locate the issue quickly.
                </p>
              </div>

              
              {/* Submit Button */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Button
                  type="submit"
                  className="civic-button-primary flex-1"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting Report...
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4 mr-2" />
                      Submit Issue Report
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(-1)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                By submitting this report, you agree that the information provided is accurate 
                and you consent to follow up communications from local authorities.
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
      {isPredicting && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="text-center text-white space-y-3">
            <Loader2 className="w-10 h-10 animate-spin mx-auto" />
            <p className="text-lg font-medium">Analyzing image with AI...</p>
            <p className="text-sm opacity-80">Please wait, this might take a few seconds</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportIssue;