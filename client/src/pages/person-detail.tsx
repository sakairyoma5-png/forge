import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import {
  Sparkles, Loader2, LogIn, ExternalLink, Briefcase, BookOpen,
  User, Lightbulb
} from "lucide-react";
import { useTrackView } from "@/hooks/use-track-view";

export default function PersonDetail() {
  const [, params] = useRoute("/person/:pageId");
  const pageId = params?.pageId;
  const { isAuthenticated } = useAuth();

  const { data: person, isLoading } = useQuery<any>({
    queryKey: ["/api/people", pageId],
    queryFn: async () => {
      const res = await fetch(`/api/people/${pageId}`);
      if (!res.ok) throw new Error("Person not found");
      return res.json();
    },
    enabled: !!pageId,
  });

  useTrackView("person", pageId, person?.title, person?.thumbnail);

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/analyze-person", {
        name: person.title,
        extract: person.extract,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/interest-scores"] });
    },
  });

  const analysis = analyzeMutation.data;
  const isPending = analyzeMutation.isPending;

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex gap-6 flex-wrap">
          <Skeleton className="w-40 h-40 rounded-full flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <Skeleton className="h-8 w-1/2 mb-4" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!person) return null;

  const bioPreview = person.extract?.split("\n").slice(0, 5).join("\n") || "";

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="flex gap-6 flex-wrap">
            {person.thumbnail && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-36 flex-shrink-0"
              >
                <img
                  src={person.thumbnail}
                  alt={person.title}
                  className="w-full rounded-md shadow-lg"
                  data-testid="img-person-photo"
                />
              </motion.div>
            )}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex-1 min-w-0"
            >
              <Badge variant="secondary" className="mb-2 text-xs">
                <User className="w-3 h-3 mr-1" />
                実在の人物
              </Badge>
              <h1 className="font-serif text-2xl md:text-3xl font-bold mb-3" data-testid="text-person-title">{person.title}</h1>
            </motion.div>
          </div>

          {bioPreview && (
            <div>
              <h2 className="font-semibold text-lg mb-3">経歴</h2>
              <p className="text-muted-foreground leading-relaxed text-sm whitespace-pre-line" data-testid="text-bio">
                {bioPreview}
              </p>
            </div>
          )}

          {analysis ? (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <Card className="p-6" data-testid="card-career-insights">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <h2 className="font-semibold text-lg">キャリアインサイト</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line mb-4" data-testid="text-analysis">
                  {analysis.analysis}
                </p>
                {analysis.careerTags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.careerTags.map((tag: string) => (
                      <Badge key={tag} variant="outline" className="text-xs capitalize">{tag}</Badge>
                    ))}
                  </div>
                )}
              </Card>

              {analysis.keyLessons?.length > 0 && (
                <Card className="p-6" data-testid="card-key-lessons">
                  <div className="flex items-center gap-2 mb-4">
                    <Lightbulb className="w-5 h-5 text-primary" />
                    <h2 className="font-semibold text-lg">学べるポイント</h2>
                  </div>
                  <div className="space-y-3">
                    {analysis.keyLessons.map((lesson: string, idx: number) => (
                      <div key={idx} className="flex gap-3" data-testid={`text-lesson-${idx}`}>
                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-xs">
                          {idx + 1}
                        </div>
                        <p className="text-sm text-muted-foreground">{lesson}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {analysis.occupations?.length > 0 && (
                <Card className="p-6" data-testid="card-occupations">
                  <div className="flex items-center gap-2 mb-4">
                    <Briefcase className="w-5 h-5 text-primary" />
                    <h2 className="font-semibold text-lg">関連する職業</h2>
                  </div>
                  <div className="space-y-4">
                    {analysis.occupations.map((occ: any, idx: number) => (
                      <Link
                        key={idx}
                        href={`/occupation/${encodeURIComponent(occ.nameJa)}/${encodeURIComponent(occ.name)}`}
                      >
                        <div className="pl-4 border-l-2 border-primary/30 hover-elevate cursor-pointer rounded-r-md p-2 -ml-0" data-testid={`link-occupation-${idx}`}>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium">{occ.nameJa}</span>
                            <Badge variant="secondary" className="text-xs">{occ.name}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{occ.description}</p>
                          <p className="text-xs text-muted-foreground mt-1">{occ.relevance}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </Card>
              )}
            </motion.div>
          ) : isAuthenticated ? (
            <Card className="p-6 text-center" data-testid="card-analyze-cta">
              <Sparkles className="w-8 h-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">キャリアとのつながりを発見</h3>
              <p className="text-sm text-muted-foreground mb-4">
                AIがこの人物のキャリアを分析し、関連する職業、業界、スキルを明らかにします。
              </p>
              <Button onClick={() => analyzeMutation.mutate()} disabled={isPending} data-testid="button-analyze">
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    分析中...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    キャリアパスを分析する
                  </>
                )}
              </Button>
            </Card>
          ) : (
            <Card className="p-6 text-center" data-testid="card-login-cta">
              <Sparkles className="w-8 h-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">キャリアとのつながりを発見</h3>
              <p className="text-sm text-muted-foreground mb-4">
                ログインすると、AIがこの人物のキャリアを分析し、あなたに合った情報を提案します。
              </p>
              <a href="/api/login">
                <Button data-testid="button-login-to-analyze">
                  <LogIn className="w-4 h-4 mr-2" />
                  ログインして分析する
                </Button>
              </a>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          {person.url && (
            <a href={person.url} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="w-full" data-testid="button-wikipedia">
                <ExternalLink className="w-4 h-4 mr-2" />
                Wikipediaで見る
              </Button>
            </a>
          )}
          <Card className="p-4" data-testid="card-quick-actions">
            <h3 className="font-semibold mb-3 text-sm">クイックアクション</h3>
            <div className="space-y-2">
              <Link href="/explore">
                <Button variant="outline" className="w-full justify-start" data-testid="button-browse-more">
                  <BookOpen className="w-4 h-4 mr-2" />
                  もっと物語を探す
                </Button>
              </Link>
              <Link href="/recommendations">
                <Button variant="outline" className="w-full justify-start" data-testid="button-recommendations">
                  <Sparkles className="w-4 h-4 mr-2" />
                  おすすめを見る
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
