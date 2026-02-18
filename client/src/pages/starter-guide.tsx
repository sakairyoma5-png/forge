import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import { BookOpen, Zap, Target, Sparkles, Loader2, Calendar, LogIn } from "lucide-react";
import type { StarterGuide } from "@shared/schema";

export default function StarterGuidePage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: guide, isLoading } = useQuery<StarterGuide>({
    queryKey: ["/api/starter-guide"],
    enabled: isAuthenticated,
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/starter-guide", {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/starter-guide"] });
    },
  });

  const books = (guide?.books as any[]) || [];
  const skills = (guide?.skills as any[]) || [];
  const actions = (guide?.actions as any[]) || [];

  if (!authLoading && !isAuthenticated) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <Card className="p-12 text-center" data-testid="card-login-required">
            <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">ログインが必要です</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              90日ガイドを生成するにはログインしてください。あなたの探索パターンに基づいたパーソナライズされたロードマップを作成します。
            </p>
            <a href="/api/login">
              <Button data-testid="button-login">
                <LogIn className="w-4 h-4 mr-2" />
                ログイン
              </Button>
            </a>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="font-serif text-2xl font-bold" data-testid="text-page-title">あなたの90日スターターガイド</h1>
          <p className="text-sm text-muted-foreground mt-1">
            あなたの探索パターンに基づいたパーソナライズされたロードマップ
          </p>
        </div>

        {isLoading || authLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-md" />
            ))}
          </div>
        ) : !guide ? (
          <Card className="p-12 text-center" data-testid="card-generate-cta">
            <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">ガイドを生成する</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              あなたが探索した映画や物語に基づいて、AIが書籍、スキル、具体的なアクションを含む90日間のアクションプランを作成します。
            </p>
            <Button
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
              data-testid="button-generate-guide"
            >
              {generateMutation.isPending ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />生成中...</>
              ) : (
                <><Sparkles className="w-4 h-4 mr-2" />ガイドを生成する</>
              )}
            </Button>
          </Card>
        ) : (
          <div className="space-y-8">
            {guide.summary && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="p-6" data-testid="card-summary">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-5 h-5 text-primary" />
                    <h2 className="font-semibold text-lg">あなたの道</h2>
                  </div>
                  <p className="text-muted-foreground leading-relaxed" data-testid="text-summary">{guide.summary}</p>
                </Card>
              </motion.div>
            )}

            {books.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen className="w-5 h-5 text-primary" />
                  <h2 className="font-semibold text-lg">読むべき5冊の本</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {books.map((book: any, i: number) => (
                    <Card key={i} className="p-4" data-testid={`card-book-${i}`}>
                      <h3 className="font-medium mb-1" data-testid={`text-book-title-${i}`}>{book.title}</h3>
                      <p className="text-sm text-muted-foreground mb-2">著者: {book.author}</p>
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
                  <h2 className="font-semibold text-lg">身につけるべき3つのスキル</h2>
                </div>
                <div className="space-y-3">
                  {skills.map((skill: any, i: number) => (
                    <Card key={i} className="p-4" data-testid={`card-skill-${i}`}>
                      <h3 className="font-medium mb-1" data-testid={`text-skill-name-${i}`}>{skill.name}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{skill.description}</p>
                      {skill.resources && (
                        <p className="text-xs text-muted-foreground">参考リソース: {skill.resources}</p>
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
                  <h2 className="font-semibold text-lg">実行すべき3つのアクション</h2>
                </div>
                <div className="space-y-3">
                  {actions.map((action: any, i: number) => (
                    <Card key={i} className="p-4" data-testid={`card-action-${i}`}>
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <h3 className="font-medium" data-testid={`text-action-title-${i}`}>{action.title}</h3>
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
