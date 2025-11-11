import { Bot, User } from "lucide-react";
import { Card } from "./ui/card";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
}

export const ChatMessage = ({ role, content }: ChatMessageProps) => {
  return (
    <div className={`flex gap-3 ${role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2 duration-500`}>
      {role === "assistant" && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
          <Bot className="w-5 h-5 text-primary-foreground" />
        </div>
      )}
      <Card className={`px-4 py-3 max-w-[80%] ${
        role === "user" 
          ? "bg-primary text-primary-foreground" 
          : "bg-card border-border"
      }`}>
        <p className="text-sm whitespace-pre-wrap">{content}</p>
      </Card>
      {role === "user" && (
        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
          <User className="w-5 h-5 text-muted-foreground" />
        </div>
      )}
    </div>
  );
};
