import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import "leaflet/dist/leaflet.css";
import { 
  FileText, 
  Search, 
  Shield, 
  Users, 
  TrendingUp, 
  MapPin,
  CheckCircle,
  Clock,
} from "lucide-react";
import HeatMapSection from "@/contexts/HeatMap";

const Landing = () => {
  const features = [
    {
      icon: FileText,
      title: "Report Issues",
      description: "Easily report civic problems in your community with photos and location details.",
    },
    {
      icon: Search,
      title: "Track Progress", 
      description: "Monitor the status of your reports and see real-time updates from authorities.",
    },
    {
      icon: Shield,
      title: "Authority Dashboard",
      description: "Efficient tools for authorities to manage and resolve community issues.",
    },
    {
      icon: Users,
      title: "Community Engagement",
      description: "Join thousands of active citizens making their neighborhoods better.",
    },
  ];

  const stats = [
    { icon: CheckCircle, number: "12,500+", label: "Issues Resolved" },
    { icon: Clock, number: "2.5 days", label: "Average Response Time" },
    { icon: Users, number: "50,000+", label: "Active Citizens" },
    { icon: TrendingUp, number: "94%", label: "Satisfaction Rate" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-light via-background to-secondary-light overflow-hidden">
        <div className="container mx-auto px-4 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fadeIn">
              <h1 className="text-4xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
                Building Better
                <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent block">
                  Communities Together
                </span>
              </h1>
              <p className="text-lg lg:text-xl text-muted-foreground mb-8 leading-relaxed">
                Report civic issues, track their resolution, and engage with your local government 
                to create positive change in your community.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/report-issue">
                  <Button size="lg" className="civic-button-primary w-full sm:w-auto">
                    <FileText className="w-5 h-5 mr-2" />
                    Report an Issue
                  </Button>
                </Link>
                <Link to="/track-issue">
                  <Button size="lg" variant="outline" className="civic-button-secondary w-full sm:w-auto">
                    <Search className="w-5 h-5 mr-2" />
                    Track an Issue
                  </Button>
                </Link>
              </div>
            </div>
            
            {/* <div className="animate-fadeIn"> */}
              {/* <img
                src={heroImage}
                alt="Citizens engaged in civic reporting and smart city interactions"
                className="w-full h-auto rounded-2xl shadow-2xl"
              /> */}
              <HeatMapSection style={{zIndex:"0"}}/>
            {/* </div> */}
          </div>
        </div>
        
        {/* Decorative Elements */}
        <div className="absolute top-10 right-10 w-20 h-20 bg-primary/10 rounded-full blur-xl"></div>
        <div className="absolute bottom-10 left-10 w-32 h-32 bg-secondary/10 rounded-full blur-2xl"></div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-card border-b border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center animate-fadeIn" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-4">
                  <stat.icon className="w-6 h-6 text-primary" />
                </div>
                <div className="text-2xl lg:text-3xl font-bold text-foreground mb-2">{stat.number}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              How CivicReport Works
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our platform bridges the gap between citizens and local authorities, 
              making community improvement collaborative and transparent.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card 
                key={index} 
                className="civic-card hover:shadow-[var(--shadow-hover)] transition-all duration-300 animate-fadeIn" 
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <CardContent className="p-6 text-center">
                  <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl mb-4">
                    <feature.icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary via-primary-dark to-secondary text-white">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <MapPin className="w-16 h-16 mx-auto mb-6 text-white/90" />
            <h2 className="text-3xl lg:text-4xl font-bold mb-6">
              Ready to Make a Difference?
            </h2>
            <p className="text-lg lg:text-xl mb-8 text-white/90 leading-relaxed">
              Join thousands of citizens and authorities working together to build stronger, 
              more responsive communities. Your voice matters.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup">
                <Button size="lg" variant="outline" className="bg-white border-white/30 text-primary hover:bg-white/10 w-full sm:w-auto">
                  <Users className="w-5 h-5 mr-2" />
                  Get Started Today
                </Button>
              </Link>
              <Link to="/about">
                <Button size="lg" variant="outline" className="border-white/30 text-black hover:bg-white/10 w-full sm:w-auto">
                  Learn More
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;