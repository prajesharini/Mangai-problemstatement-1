import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, AlertCircle, Shield } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface User {
  id: string;
  name: string;
  phone: string;
}

interface Alert {
  id: string;
  alert_message: string;
  alert_time: string;
  location: string | null;
  status: string;
  user_id: string;
  profiles: {
    name: string;
    phone: string;
  };
}

const Admin = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAlerts: 0,
    totalContacts: 0,
  });

  useEffect(() => {
    checkAdminAccess();
    fetchData();
  }, []);

  const checkAdminAccess = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
      return;
    }

    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", session.user.id);

    const isAdmin = roles?.some(r => r.role === "admin");
    if (!isAdmin) {
      toast.error("Access denied. Admin privileges required.");
      navigate("/dashboard");
    }
  };

  const fetchData = async () => {
    try {
      // Fetch all users
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("id, name, phone")
        .order("created_at", { ascending: false });

      if (profilesData) {
        setUsers(profilesData);
        setStats(prev => ({ ...prev, totalUsers: profilesData.length }));
      }

      // Fetch all alerts with user info
      const { data: alertsData } = await supabase
        .from("alerts")
        .select(`
          *,
          profiles (
            name,
            phone
          )
        `)
        .order("alert_time", { ascending: false });

      if (alertsData) {
        setAlerts(alertsData as any);
        setStats(prev => ({ ...prev, totalAlerts: alertsData.length }));
      }

      // Get total contacts count
      const { count } = await supabase
        .from("emergency_contacts")
        .select("*", { count: "exact", head: true });

      setStats(prev => ({ ...prev, totalContacts: count || 0 }));
    } catch (error) {
      console.error("Error fetching admin data:", error);
      toast.error("Failed to load admin data");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-secondary">
      <Navbar isAdmin={true} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2 flex items-center">
            <Shield className="mr-3 h-8 w-8 text-primary" />
            Admin Dashboard
          </h2>
          <p className="text-muted-foreground">
            Manage users and monitor emergency alerts
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <Users className="mr-2 h-5 w-5 text-primary" />
                Total Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">{stats.totalUsers}</p>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <AlertCircle className="mr-2 h-5 w-5 text-primary" />
                Total Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">{stats.totalAlerts}</p>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <Users className="mr-2 h-5 w-5 text-primary" />
                Total Contacts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">{stats.totalContacts}</p>
            </CardContent>
          </Card>
        </div>

        {/* All Alerts */}
        <Card className="shadow-medium mb-8">
          <CardHeader>
            <CardTitle>All Emergency Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            {alerts.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No alerts yet
              </p>
            ) : (
              <div className="space-y-4">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold text-foreground">{alert.alert_message}</p>
                        <p className="text-sm text-muted-foreground">
                          User: {alert.profiles?.name || "Unknown"} ({alert.profiles?.phone || "No phone"})
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(alert.alert_time).toLocaleString()}
                      </span>
                    </div>
                    {alert.location && (
                      <p className="text-sm text-muted-foreground">
                        Location: {alert.location}
                      </p>
                    )}
                    <span className="inline-block mt-2 px-2 py-1 bg-primary/10 text-primary text-xs rounded">
                      {alert.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* All Users */}
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle>All Users</CardTitle>
          </CardHeader>
          <CardContent>
            {users.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No users yet
              </p>
            ) : (
              <div className="space-y-4">
                {users.map((user) => (
                  <div
                    key={user.id}
                    className="p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <p className="font-semibold text-foreground">{user.name}</p>
                    <p className="text-sm text-muted-foreground">{user.phone}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Admin;
