import { Shield, Users, Bell, MessageCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Shield,
      title: "Emergency SOS",
      description: "One-tap emergency alert to your trusted contacts with location sharing",
    },
    {
      icon: Users,
      title: "Emergency Contacts",
      description: "Store up to 10 trusted contacts for instant emergency notifications",
    },
    {
      icon: Bell,
      title: "Alert History",
      description: "Track all your safety alerts and emergency responses",
    },
    {
      icon: MessageCircle,
      title: "Mangai Buddy",
      description: "24/7 AI companion providing safety tips and emotional support",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-secondary">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 sm:py-24">
        <div className="flex flex-col items-center text-center space-y-8">
          <div className="flex items-center space-x-3">
            <Shield className="h-16 w-16 text-primary" />
            <h1 className="text-5xl sm:text-6xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Mangai
            </h1>
          </div>
          
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground max-w-3xl">
            Your Safety Companion, Always by Your Side
          </h2>
          
          <p className="text-lg text-muted-foreground max-w-2xl">
            Empowering women with instant emergency alerts, trusted contacts, and AI-powered safety support.
            Because your safety matters, anytime, anywhere.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Button
              size="lg"
              onClick={() => navigate("/auth")}
              className="bg-gradient-primary hover:opacity-90 shadow-medium text-lg px-8"
            >
              Get Started
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/auth")}
              className="text-lg px-8 border-primary/50 hover:bg-primary/5"
            >
              Sign In
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <h3 className="text-3xl font-bold text-center mb-12 text-foreground">
          Powerful Features for Your Safety
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="shadow-soft hover:shadow-medium transition-all">
              <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                <div className="bg-primary/10 p-4 rounded-full">
                  <feature.icon className="h-8 w-8 text-primary" />
                </div>
                <h4 className="text-xl font-semibold text-foreground">{feature.title}</h4>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16 mb-16">
        <Card className="bg-gradient-primary shadow-strong">
          <CardContent className="p-8 sm:p-12 text-center space-y-6">
            <h3 className="text-3xl sm:text-4xl font-bold text-white">
              Ready to Feel Safer?
            </h3>
            <p className="text-xl text-white/90 max-w-2xl mx-auto">
              Join thousands of women who trust Mangai for their safety and peace of mind.
            </p>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => navigate("/auth")}
              className="text-lg px-8 shadow-medium"
            >
              Create Your Account
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default Index;
