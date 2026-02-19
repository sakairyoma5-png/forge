import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { posterUrl } from "@/lib/tmdb";
import { motion } from "framer-motion";
import {
  Film, BookOpen, Users, Sparkles, ArrowRight,
  Clock, TrendingUp, Briefcase, Compass
} from "lucide-react";
import type { ViewHistory, InterestScore } from "@shared/schema";

const SCORE_LABELS: Record<string, string> = {
  tech: "テクノロジー",
  finance: "ファイナンス",
  startup: "スタートアップ",
  creative: "クリエイティブ",
  leadership: "リーダーシップ",
  social: "ソーシャル",
};

const SCORE_COLORS: Record<string, string> = {
  tech: "bg-blue-500",
  finance: "bg-emerald-500",
  startup: "bg-orange-500",
  creative: "bg-purple-500",
  leadership: "bg-red-500",
  social: "bg-teal-500",
};

const CONTENT_ICONS: Record<string, any> = {
  movie: Film,
  book: BookOpen,
  person: Users,
};

const CONTENT_ROUTES: Record<string, string> = {
  movie: "/story",
  book: "/book",
  person: "/person",
};

function ScoreBar({ label, value, color }: { label: string; value: number; color: string }) {
  const pct = Math.round(value * 100);
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-sm font-medium">{pct}%</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  const { data: history, isLoading: historyLoading } = useQuery<ViewHistory[]>({
    queryKey: ["/api/view-history"],
    enabled: isAuthenticated,
  });

  const { data: scores, isLoading: scoresLoading } = useQuery<InterestScore>({
    queryKey: ["/api/interest-scores"],
    enabled: isAuthenticated,
  });

  const { data: curated } = useQuery<any>({
    queryKey: ["/api/tmdb/curated"],
  });

  const { data: curatedBooks } = useQuery<any>({
    queryKey: ["/api/books/curated"],
  });

  const { data: curatedPeople } = useQuery<any>({
    queryKey: ["/api/people/curated"],
  });

  const displayName = user?.firstName
    ? `${user.firstName}さん`
    : "ユーザー";

  const hasScores = scores && Object.entries(SCORE_LABELS).some(
    ([key]) => (scores as any)[key] > 0
  );

  const recentHistory = history?.slice(0, 8) || [];
  const recommendedMovies = curated?.results?.slice(0, 4) || [];
  const recommendedBooks = curatedBooks?.items?.slice(0, 4) || [];
  const recommendedPeople = curatedPeople?.results?.slice(0, 4) || [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-welcome">
          おかえりなさい、{displayName}
        </h1>
        <p className="text-muted-foreground mt-1">
          あなたの興味からキャリアの可能性を探りましょう
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section>
            <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Clock className="w-5 h-5 text-muted-foreground" />
                最近見たもの
              </h2>
              <Link href="/explore">
                <Button variant="ghost" size="sm" data-testid="link-explore-more">
                  もっと探索する
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>

            {historyLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="aspect-[2/3] rounded-md" />
                ))}
              </div>
            ) : recentHistory.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {recentHistory.map((item) => {
                  const Icon = CONTENT_ICONS[item.contentType] || Film;
                  const route = CONTENT_ROUTES[item.contentType] || "/story";
                  return (
                    <Link key={`${item.contentType}-${item.contentId}`} href={`${route}/${item.contentId}`}>
                      <Card
                        className="group cursor-pointer overflow-visible hover-elevate"
                        data-testid={`card-history-${item.contentType}-${item.contentId}`}
                      >
                        <div className="aspect-[2/3] relative overflow-hidden rounded-t-md">
                          {item.thumbnail ? (
                            <img
                              src={item.thumbnail}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-muted flex items-center justify-center">
                              <Icon className="w-8 h-8 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <div className="p-2">
                          <p className="text-xs font-medium line-clamp-2" data-testid={`text-history-title-${item.contentId}`}>
                            {item.title}
                          </p>
                        </div>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <Card className="p-8 text-center" data-testid="card-no-history">
                <Compass className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">
                  まだ閲覧履歴がありません。映画・本・人物を探索してみましょう。
                </p>
                <Link href="/explore">
                  <Button variant="outline" size="sm" className="mt-4" data-testid="button-start-exploring">
                    探索を始める
                  </Button>
                </Link>
              </Card>
            )}
          </section>

          <section>
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-muted-foreground" />
              おすすめコンテンツ
            </h2>

            <div className="space-y-4">
              {recommendedMovies.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <Film className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">映画</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {recommendedMovies.map((m: any) => (
                      <Link key={m.id} href={`/story/${m.id}`}>
                        <Card className="overflow-visible cursor-pointer hover-elevate" data-testid={`card-rec-movie-${m.id}`}>
                          <div className="aspect-[2/3] overflow-hidden rounded-t-md">
                            {m.poster_path ? (
                              <img src={posterUrl(m.poster_path)} alt={m.title} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full bg-muted flex items-center justify-center">
                                <Film className="w-8 h-8 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                          <div className="p-2">
                            <p className="text-xs font-medium line-clamp-2">{m.title}</p>
                          </div>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {recommendedBooks.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <BookOpen className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">書籍</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {recommendedBooks.map((b: any) => {
                      const info = b.volumeInfo || {};
                      const thumb = info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail;
                      const bookId = b.id || b.key?.replace("/works/", "");
                      return (
                        <Link key={bookId} href={`/book/${bookId}`}>
                          <Card className="overflow-visible cursor-pointer hover-elevate" data-testid={`card-rec-book-${bookId}`}>
                            <div className="aspect-[2/3] overflow-hidden rounded-t-md">
                              {thumb ? (
                                <img src={thumb.replace("http:", "https:")} alt={info.title} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full bg-muted flex items-center justify-center">
                                  <BookOpen className="w-8 h-8 text-muted-foreground" />
                                </div>
                              )}
                            </div>
                            <div className="p-2">
                              <p className="text-xs font-medium line-clamp-2">{info.title}</p>
                            </div>
                          </Card>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {recommendedPeople.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">人物</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {recommendedPeople.map((p: any) => (
                      <Link key={p.pageId} href={`/person/${p.pageId}`}>
                        <Card className="overflow-visible cursor-pointer hover-elevate" data-testid={`card-rec-person-${p.pageId}`}>
                          <div className="aspect-[2/3] overflow-hidden rounded-t-md">
                            {p.thumbnail ? (
                              <img src={p.thumbnail} alt={p.title} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full bg-muted flex items-center justify-center">
                                <Users className="w-8 h-8 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                          <div className="p-2">
                            <p className="text-xs font-medium line-clamp-2">{p.title}</p>
                          </div>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section>
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-muted-foreground" />
              興味の傾向
            </h2>
            {scoresLoading ? (
              <Card className="p-4 space-y-3">
                {[...Array(6)].map((_, i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </Card>
            ) : hasScores ? (
              <Card className="p-4 space-y-3" data-testid="card-interest-scores">
                {Object.entries(SCORE_LABELS).map(([key, label]) => (
                  <ScoreBar
                    key={key}
                    label={label}
                    value={(scores as any)[key] || 0}
                    color={SCORE_COLORS[key]}
                  />
                ))}
              </Card>
            ) : (
              <Card className="p-6 text-center" data-testid="card-no-scores">
                <TrendingUp className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  映画・本・人物を分析して興味の傾向を把握しましょう
                </p>
              </Card>
            )}
          </section>

          <section>
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <Briefcase className="w-5 h-5 text-muted-foreground" />
              クイックアクション
            </h2>
            <div className="space-y-2">
              <Link href="/explore">
                <Card className="p-3 cursor-pointer hover-elevate" data-testid="link-quick-explore">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-md bg-blue-500/10">
                      <Compass className="w-4 h-4 text-blue-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">コンテンツを探索</p>
                      <p className="text-xs text-muted-foreground">映画・本・人物を探す</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </Card>
              </Link>
              <Link href="/recommendations">
                <Card className="p-3 cursor-pointer hover-elevate" data-testid="link-quick-recommendations">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-md bg-purple-500/10">
                      <Sparkles className="w-4 h-4 text-purple-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">おすすめを見る</p>
                      <p className="text-xs text-muted-foreground">AI分析に基づく機会</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </Card>
              </Link>
              <Link href="/guide">
                <Card className="p-3 cursor-pointer hover-elevate" data-testid="link-quick-guide">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-md bg-emerald-500/10">
                      <BookOpen className="w-4 h-4 text-emerald-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">90日ガイド</p>
                      <p className="text-xs text-muted-foreground">ステップバイステップ計画</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </Card>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
