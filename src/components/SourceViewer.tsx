import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Brain, Sparkles } from "lucide-react";

interface SourceViewerProps {
  gpt: string;
  gemini: string;
}

export const SourceViewer = ({ gpt, gemini }: SourceViewerProps) => {
  return (
    <div className="grid md:grid-cols-2 gap-4 mt-4">
      <Card className="p-4 bg-card/50 border-primary/20">
        <div className="flex items-center gap-2 mb-3">
          <Brain className="w-4 h-4 text-primary" />
          <Badge variant="outline" className="text-xs border-primary/30">GPT-5</Badge>
        </div>
        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{gpt}</p>
      </Card>
      <Card className="p-4 bg-card/50 border-accent/20">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-accent" />
          <Badge variant="outline" className="text-xs border-accent/30">Gemini</Badge>
        </div>
        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{gemini}</p>
      </Card>
    </div>
  );
};
