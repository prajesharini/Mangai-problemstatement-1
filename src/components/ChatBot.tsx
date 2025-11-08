import { useState } from "react";
import { MessageCircle, X, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Message {
  text: string;
  sender: "user" | "bot";
}

const safetyTips = [
  "Share your location with trusted contacts regularly",
  "Trust your instincts - if something feels wrong, it probably is",
  "Keep your phone charged and accessible at all times",
  "Avoid isolated areas, especially at night",
  "Let someone know your plans and expected return time",
  "Stay aware of your surroundings",
  "Have emergency numbers saved and easily accessible",
];

export const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { text: "Hi! I'm Mangai Buddy. I'm here to provide safety tips and support. How can I help you today?", sender: "bot" }
  ]);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = { text: input, sender: "user" as const };
    setMessages(prev => [...prev, userMessage]);

    // Simple response logic
    setTimeout(() => {
      let response = "";
      const lowerInput = input.toLowerCase();

      if (lowerInput.includes("tip") || lowerInput.includes("safety")) {
        const randomTip = safetyTips[Math.floor(Math.random() * safetyTips.length)];
        response = `Here's a safety tip: ${randomTip}`;
      } else if (lowerInput.includes("help") || lowerInput.includes("emergency")) {
        response = "If you're in immediate danger, please use the SOS button on your dashboard. Stay calm and find a safe place.";
      } else if (lowerInput.includes("contact")) {
        response = "Make sure to add at least 3 emergency contacts who can be quickly reached in case of emergency.";
      } else {
        response = "I'm here to help you stay safe. You can ask me about safety tips, emergency procedures, or how to use the app features.";
      }

      setMessages(prev => [...prev, { text: response, sender: "bot" }]);
    }, 500);

    setInput("");
  };

  return (
    <>
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-strong bg-gradient-primary hover:opacity-90 z-50"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {isOpen && (
        <Card className="fixed bottom-6 right-6 w-80 sm:w-96 h-[500px] shadow-strong z-50 flex flex-col">
          <div className="bg-gradient-primary p-4 rounded-t-lg flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <MessageCircle className="h-5 w-5 text-white" />
              <h3 className="font-semibold text-white">Mangai Buddy</h3>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-lg ${
                      msg.sender === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    <p className="text-sm">{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          <div className="p-4 border-t border-border flex space-x-2">
            <Input
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSend()}
            />
            <Button size="sm" onClick={handleSend}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      )}
    </>
  );
};
