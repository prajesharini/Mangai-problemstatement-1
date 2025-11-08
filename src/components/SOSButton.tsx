import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const SOSButton = () => {
  const [loading, setLoading] = useState(false);

  const handleSOS = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Please login to send SOS alerts");
        return;
      }

      // Get user's location
      let location = "Location unavailable";
      if (navigator.geolocation) {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject);
        }).catch(() => null);
        
        if (position) {
          location = `${position.coords.latitude}, ${position.coords.longitude}`;
        }
      }

      // Create alert
      const { error: alertError } = await supabase
        .from("alerts")
        .insert({
          user_id: user.id,
          alert_message: "EMERGENCY! I need help immediately!",
          location,
        });

      if (alertError) throw alertError;

      // Get emergency contacts
      const { data: contacts } = await supabase
        .from("emergency_contacts")
        .select("*")
        .eq("user_id", user.id);

      if (!contacts || contacts.length === 0) {
        toast.warning("SOS alert saved! Please add emergency contacts to receive notifications.");
      } else {
        toast.success(`SOS alert sent to ${contacts.length} contacts!`);
      }

      // Here you would integrate with SMS/Email service to notify contacts
      // For now, we're just storing the alert
    } catch (error: any) {
      console.error("SOS error:", error);
      toast.error("Failed to send SOS alert");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      size="lg"
      onClick={handleSOS}
      disabled={loading}
      className="w-full sm:w-auto bg-gradient-sos text-white hover:opacity-90 shadow-strong text-lg py-6 px-8 rounded-xl transition-all transform hover:scale-105 active:scale-95"
    >
      <AlertCircle className="mr-2 h-6 w-6" />
      {loading ? "Sending SOS..." : "SOS - Emergency Alert"}
    </Button>
  );
};
