import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Clock, MapPin } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SOSButton } from "@/components/SOSButton";
import { ChatBot } from "@/components/ChatBot";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Profile {
  name: string;
  phone: string;
}

interface Alert {
  id: string;
  alert_message: string;
  alert_time: string;
  location: string | null;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [contactCount, setContactCount] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    checkAuth();
    fetchData();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
      return;
    }

    // Check if user is admin
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", session.user.id);
    
    if (roles?.some(r => r.role === "admin")) {
      setIsAdmin(true);
    }
  };

  const fetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("name, phone")
        .eq("id", user.id)
        .single();

      if (profileData) setProfile(profileData);

      // Fetch contacts count
      const { count } = await supabase
        .from("emergency_contacts")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);

      setContactCount(count || 0);

      // Fetch recent alerts
      const { data: alertsData } = await supabase
        .from("alerts")
        .select("*")
        .eq("user_id", user.id)
        .order("alert_time", { ascending: false })
        .limit(5);

      if (alertsData) setAlerts(alertsData);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load dashboard data");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-secondary">
      <Navbar isAdmin={isAdmin} />
      
      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">
            Welcome back, {profile?.name || "User"}!
          </h2>
          <p className="text-muted-foreground">
            Your safety dashboard is ready. Stay safe and connected.
          </p>
        </div>

        {/* SOS Button */}
        <div className="mb-8 flex justify-center">
          <SOSButton />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <User className="mr-2 h-5 w-5 text-primary" />
                Your Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-1">Phone</p>
              <p className="font-semibold">{profile?.phone || "Not set"}</p>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <User className="mr-2 h-5 w-5 text-primary" />
                Emergency Contacts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">{contactCount}/10</p>
              <Button
                variant="link"
                className="p-0 h-auto text-sm mt-2"
                onClick={() => navigate("/contacts")}
              >
                Manage Contacts
              </Button>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <Clock className="mr-2 h-5 w-5 text-primary" />
                Total Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">{alerts.length}</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Alerts */}
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle>Recent Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            {alerts.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No alerts yet. Use the SOS button in case of emergency.
              </p>
            ) : (
              <div className="space-y-4">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-semibold text-foreground">{alert.alert_message}</p>
                      <span className="text-xs text-muted-foreground">
                        {new Date(alert.alert_time).toLocaleString()}
                      </span>
                    </div>
                    {alert.location && (
                      <p className="text-sm text-muted-foreground flex items-center">
                        <MapPin className="h-3 w-3 mr-1" />
                        {alert.location}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ChatBot />
    </div>
  );
};

export default Dashboard;
