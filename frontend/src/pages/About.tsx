import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Target, 
  Users, 
  Shield, 
  Zap,
  Globe,
  Heart,
  CheckCircle,
  MessageCircle
} from "lucide-react";

const About = () => {
  const features = [
    {
      icon: Users,
      title: "Community Driven",
      description: "Empowering citizens to actively participate in improving their neighborhoods and communities."
    },
    {
      icon: Shield,
      title: "Transparent Process",
      description: "Complete visibility into issue resolution with real-time tracking and status updates."
    },
    {
      icon: Zap,
      title: "Fast Response",
      description: "Streamlined workflow ensures quick assignment and resolution of civic issues."
    },
    {
      icon: Globe,
      title: "Smart City Integration",
      description: "Modern platform designed for digital governance and smart city initiatives."
    }
  ];

  const sdgGoals = [
    { number: 3, title: "Good Health and Well-being", description: "Creating safer, healthier communities" },
    { number: 11, title: "Sustainable Cities", description: "Building inclusive, resilient urban areas" },
    { number: 16, title: "Peace and Justice", description: "Promoting responsive, inclusive governance" },
    { number: 17, title: "Partnerships", description: "Strengthening citizen-government collaboration" }
  ];

  const stats = [
    { number: "50,000+", label: "Active Citizens", icon: Users },
    { number: "12,500+", label: "Issues Resolved", icon: CheckCircle },
    { number: "2.5 days", label: "Avg Response Time", icon: Zap },
    { number: "94%", label: "Satisfaction Rate", icon: Heart }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-light via-background to-secondary-light py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">
              About CivicReport
            </h1>
            <p className="text-lg lg:text-xl text-muted-foreground mb-8 leading-relaxed">
              CivicReport is a comprehensive crowdsourced civic issue reporting and resolution system 
              that bridges the gap between citizens and local authorities, fostering transparent 
              governance and community engagement.
            </p>
            <div className="flex items-center justify-center gap-2 text-primary">
              <Target className="w-6 h-6" />
              <span className="font-semibold">Building Better Communities Together</span>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
                Our Mission
              </h2>
              <p className="text-lg text-muted-foreground">
                To create transparent, efficient, and responsive governance through citizen engagement and technology
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h3 className="text-2xl font-bold text-foreground mb-4">
                  Empowering Citizens
                </h3>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  We believe that every citizen should have a voice in shaping their community. 
                  CivicReport provides an easy, accessible platform for reporting issues, 
                  tracking progress, and engaging with local authorities.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2 text-muted-foreground">
                    <CheckCircle className="w-5 h-5 text-success" />
                    Simple, user-friendly reporting process
                  </li>
                  <li className="flex items-center gap-2 text-muted-foreground">
                    <CheckCircle className="w-5 h-5 text-success" />
                    Real-time tracking and updates
                  </li>
                  <li className="flex items-center gap-2 text-muted-foreground">
                    <CheckCircle className="w-5 h-5 text-success" />
                    Community engagement and feedback
                  </li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-2xl font-bold text-foreground mb-4">
                  Supporting Authorities
                </h3>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  Local governments and authorities get powerful tools to manage, 
                  prioritize, and resolve civic issues efficiently while maintaining 
                  transparent communication with their constituents.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2 text-muted-foreground">
                    <CheckCircle className="w-5 h-5 text-success" />
                    Centralized issue management dashboard
                  </li>
                  <li className="flex items-center gap-2 text-muted-foreground">
                    <CheckCircle className="w-5 h-5 text-success" />
                    Priority-based workflow system
                  </li>
                  <li className="flex items-center gap-2 text-muted-foreground">
                    <CheckCircle className="w-5 h-5 text-success" />
                    Analytics and performance tracking
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-card border-y border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
                Key Features
              </h2>
              <p className="text-lg text-muted-foreground">
                Designed with both citizens and authorities in mind
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
              {features.map((feature, index) => (
                <Card 
                  key={index} 
                  className="civic-card hover:shadow-[var(--shadow-hover)] transition-all duration-300"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <feature.icon className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-foreground mb-2">{feature.title}</h3>
                        <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-primary via-primary-dark to-secondary text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                Our Impact
              </h2>
              <p className="text-lg text-white/90">
                Making a real difference in communities across the region
              </p>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-2xl mb-4">
                    <stat.icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-3xl lg:text-4xl font-bold mb-2">{stat.number}</div>
                  <div className="text-white/80">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SDG Goals Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
                Supporting UN SDG Goals
              </h2>
              <p className="text-lg text-muted-foreground">
                CivicReport contributes to achieving the United Nations Sustainable Development Goals
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              {sdgGoals.map((goal, index) => (
                <Card key={index} className="civic-card">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-primary to-secondary text-white rounded-lg flex items-center justify-center flex-shrink-0 font-bold text-lg">
                        {goal.number}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">{goal.title}</h3>
                        <p className="text-muted-foreground">{goal.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-card border-t border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Get in Touch
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Have questions or suggestions? We'd love to hear from you.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="civic-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <MessageCircle className="w-5 h-5" />
                    General Support
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-3">
                    For technical support or general questions about using CivicReport.
                  </p>
                  <p className="text-primary font-medium">support@civicreport.com</p>
                </CardContent>
              </Card>
              
              <Card className="civic-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Users className="w-5 h-5" />
                    Partnership Inquiries
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-3">
                    Interested in implementing CivicReport in your city or organization?
                  </p>
                  <p className="text-primary font-medium">partnerships@civicreport.com</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;