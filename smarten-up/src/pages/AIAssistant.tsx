import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Send,
  Bot,
  User,
  Volume2,
  VolumeX,
  Lightbulb,
  BookOpen,
  Calculator,
  Atom,
  Globe,
  Mic,
  MicOff,
  Brain
} from "lucide-react";
import { toast } from "sonner";

/* -------------------- Types -------------------- */
interface Message {
  id: string;
  type: "user" | "ai";
  content: string;
  timestamp: Date;
}

/* -------------------- Constants -------------------- */
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const suggestedQuestions = [
  { question: "Explain photosynthesis in simple terms", topic: "Science", icon: Atom, color: "bg-green-500" },
  { question: "How do I solve quadratic equations?", topic: "Mathematics", icon: Calculator, color: "bg-blue-500" },
  { question: "What caused World War I?", topic: "History", icon: Globe, color: "bg-orange-500" },
  { question: "Help me write a persuasive essay", topic: "Language", icon: BookOpen, color: "bg-purple-500" }
];

/* -------------------- Component -------------------- */
export const AIAssistant = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "ai",
      content:
        "Hi! I'm your AI learning assistant powered by Gemini 🤖📚 Ask me anything related to your studies!",
      timestamp: new Date()
    }
  ]);

  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [speechEnabled, setSpeechEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  /* -------------------- Effects -------------------- */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* -------------------- Gemini API -------------------- */
  const callGeminiAPI = async (message: string): Promise<string> => {
    if (!GEMINI_API_KEY) {
      throw new Error("Gemini API key missing");
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are an educational AI assistant.
Explain clearly, step by step, with examples when useful.

Question: ${message}`
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1000
          }
        })
      }
    );

    const data = await response.json();
    return (
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response"
    );
  };

  /* -------------------- Send Message -------------------- */
  const handleSendMessage = async (content?: string) => {
    const text = content || inputMessage.trim();
    if (!text) return;

    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), type: "user", content: text, timestamp: new Date() }
    ]);

    setInputMessage("");
    setIsLoading(true);

    try {
      const aiReply = await callGeminiAPI(text);

      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), type: "ai", content: aiReply, timestamp: new Date() }
      ]);

      if (speechEnabled && "speechSynthesis" in window) {
        speechSynthesis.speak(new SpeechSynthesisUtterance(aiReply));
      }
    } catch (error) {
      toast.error("Gemini API error. Using fallback response.");

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content:
            "I'm having trouble connecting to Gemini right now. Please try again later.",
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  /* -------------------- Speech -------------------- */
  const toggleSpeech = () => {
    setSpeechEnabled((p) => !p);
    toast.success(speechEnabled ? "Speech disabled" : "Speech enabled");
  };

  const startListening = () => {
    const SpeechRecognition =
      (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;

    if (!SpeechRecognition) {
      toast.error("Speech recognition not supported");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (e: any) => setInputMessage(e.results[0][0].transcript);

    recognition.start();
  };

  /* -------------------- UI -------------------- */
  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-4">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>AI Learning Assistant</CardTitle>
            <Button variant="outline" size="sm" onClick={toggleSpeech}>
              {speechEnabled ? <Volume2 /> : <VolumeX />}
            </Button>
          </div>
        </CardHeader>
      </Card>

      <Card className="flex-1 flex flex-col">
        <CardContent className="p-0 flex flex-col flex-1">
          <ScrollArea className="flex-1 p-4">
            {messages.map((m) => (
              <div key={m.id} className={`flex gap-3 mb-4 ${m.type === "user" && "flex-row-reverse"}`}>
                <Avatar>
                  {m.type === "ai" ? <Bot /> : <User />}
                </Avatar>
                <div className="bg-muted p-3 rounded-lg max-w-[80%] whitespace-pre-wrap">
                  {m.content}
                </div>
              </div>
            ))}
            {isLoading && <p className="text-sm text-muted-foreground">Thinking...</p>}
            <div ref={messagesEndRef} />
          </ScrollArea>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-4 flex gap-2 border-t"
          >
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask me anything..."
              disabled={isLoading}
            />
            <Button type="button" variant="outline" onClick={startListening}>
              {isListening ? <MicOff /> : <Mic />}
            </Button>
            <Button type="submit" disabled={!inputMessage.trim() || isLoading}>
              <Send />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
