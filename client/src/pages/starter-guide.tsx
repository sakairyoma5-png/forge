import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { getSessionId } from "@/lib/session";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, Zap, Target, Sparkles, Loader2, Calendar } from "lucide-react";
import type { StarterGuide } from "@shared/schema";

export default function StarterGuidePage() {
  const sessionId = getSessionId();

  const { data: guide, isLoading } = useQuery<StarterGuide>({
    queryKey: ["/api/starter-guide", sessionId],
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/starter-guide", { sessionId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/starter-guide", sessionId] });
    },
  });

  const books = (guide?.books as any[]) || [];
  const skills = (guide?.skills as any[]) || [];
  const actions = (guide?.actions as any[]) || [];

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-6">
        <div className="flex items-center gap-4 mb-8 flex-wrap">
          <Link href="/">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-bold">Your 90-Day Starter Guide</h1>
            <p className="text-sm text-muted-foreground">
              A personalized roadmap based on your exploration patterns
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-md" />
            ))}
          </div>
        ) : !guide ? (
          <Card className="p-12 text-center">
            <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">Generate Your Guide</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Based on the movies and stories you've explored, AI will create a personalized 90-day action plan with books, skills, and concrete steps.
            </p>
            <Button
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
              data-testid="button-generate-guide"
            >
              {generateMutation.isPending ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Generating...</>
              ) : (
                <><Sparkles className="w-4 h-4 mr-2" />Generate My Guide</>
              )}
            </Button>
          </Card>
        ) : (
          <div className="space-y-8">
            {guide.summary && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-5 h-5 text-primary" />
                    <h2 className="font-semibold text-lg">Your Path</h2>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{guide.summary}</p>
                </Card>
              </motion.div>
            )}

            {books.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen className="w-5 h-5 text-primary" />
                  <h2 className="font-semibold text-lg">5 Books to Read</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {books.map((book: any, i: number) => (
                    <Card key={i} className="p-4" data-testid={`card-book-${i}`}>
                      <h3 className="font-medium mb-1">{book.title}</h3>
                      <p className="text-sm text-muted-foreground mb-2">by {book.author}</p>
                      <p className="text-sm text-muted-foreground">{book.reason}</p>
                    </Card>
                  ))}
                </div>
              </motion.div>
            )}

            {skills.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <div className="flex items-center gap-2 mb-4">
                  <Zap className="w-5 h-5 text-primary" />
                  <h2 className="font-semibold text-lg">3 Skills to Build</h2>
                </div>
                <div className="space-y-3">
                  {skills.map((skill: any, i: number) => (
                    <Card key={i} className="p-4" data-testid={`card-skill-${i}`}>
                      <h3 className="font-medium mb-1">{skill.name}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{skill.description}</p>
                      {skill.resources && (
                        <p className="text-xs text-muted-foreground">Resources: {skill.resources}</p>
                      )}
                    </Card>
                  ))}
                </div>
              </motion.div>
            )}

            {actions.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <div className="flex items-center gap-2 mb-4">
                  <Target className="w-5 h-5 text-primary" />
                  <h2 className="font-semibold text-lg">3 Actions to Take</h2>
                </div>
                <div className="space-y-3">
                  {actions.map((action: any, i: number) => (
                    <Card key={i} className="p-4" data-testid={`card-action-${i}`}>
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <h3 className="font-medium">{action.title}</h3>
                        {action.timeline && (
                          <Badge variant="outline" className="text-xs flex-shrink-0">{action.timeline}</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{action.description}</p>
                    </Card>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
