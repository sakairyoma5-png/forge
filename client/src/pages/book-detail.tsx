import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import { Sparkles, BookOpen, Loader2, LogIn, ExternalLink, Briefcase, Calendar, User } from "lucide-react";
import { useTrackView } from "@/hooks/use-track-view";

export default function BookDetail() {
  const [, params] = useRoute("/book/:bookId");
  const bookId = params?.bookId;
  const { isAuthenticated } = useAuth();

  const { data: book, isLoading } = useQuery<any>({
    queryKey: ["/api/books", bookId],
    queryFn: async () => {
      const res = await fetch(`/api/books/${bookId}`);
      if (!res.ok) throw new Error("Book not found");
      return res.json();
    },
    enabled: !!bookId,
  });

  const info = book?.volumeInfo || {};
  const thumbnail = info?.imageLinks?.thumbnail || info?.imageLinks?.smallThumbnail;
  useTrackView("book", bookId, info?.title, thumbnail?.replace("http:", "https:"));

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const info = book.volumeInfo;
      const res = await apiRequest("POST", "/api/analyze-book", {
        bookId,
        title: info?.title,
        authors: info?.authors?.join(", "),
        description: info?.description,
        categories: info?.categories,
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
          <Skeleton className="w-48 h-72 rounded-md flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <Skeleton className="h-8 w-1/2 mb-4" />
            <Skeleton className="h-4 w-1/3 mb-6" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!book) return null;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="flex gap-6 flex-wrap">
            {thumbnail && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-40 flex-shrink-0"
              >
                <img
                  src={thumbnail.replace("http:", "https:")}
                  alt={info.title}
                  className="w-full rounded-md shadow-lg"
                  data-testid="img-book-cover"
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
                <BookOpen className="w-3 h-3 mr-1" />
                書籍
              </Badge>
              <h1 className="font-serif text-2xl md:text-3xl font-bold mb-2" data-testid="text-book-title">{info.title}</h1>
              {info.subtitle && (
                <p className="text-muted-foreground mb-3" data-testid="text-subtitle">{info.subtitle}</p>
              )}
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                {info.authors?.length > 0 && (
                  <span className="flex items-center gap-1" data-testid="text-authors">
                    <User className="w-3 h-3" />
                    {info.authors.join(", ")}
                  </span>
                )}
                {info.publishedDate && (
                  <span className="flex items-center gap-1" data-testid="text-published">
                    <Calendar className="w-3 h-3" />
                    {info.publishedDate.split("-")[0]}
                  </span>
                )}
                {info.pageCount && (
                  <span data-testid="text-pages">{info.pageCount}ページ</span>
                )}
              </div>
              {info.categories?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {info.categories.map((cat: string) => (
                    <Badge key={cat} variant="outline" className="text-xs">{cat}</Badge>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {info.description && (
            <div>
              <h2 className="font-semibold text-lg mb-3">概要</h2>
              <div
                className="text-muted-foreground leading-relaxed text-sm prose prose-sm dark:prose-invert max-w-none"
                data-testid="text-description"
                dangerouslySetInnerHTML={{ __html: info.description }}
              />
            </div>
          )}

          {analysis ? (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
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
              {analysis.occupations?.length > 0 && (
                <Card className="p-6 mt-4" data-testid="card-occupations">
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
                        <div className="border-l-2 border-primary/30 pl-4 hover-elevate cursor-pointer rounded-r-md p-2 -ml-0" data-testid={`link-occupation-${idx}`}>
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
                AIがこの書籍のテーマを分析し、関連するキャリアパス、業界、スキル、職業を明らかにします。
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
                ログインすると、AIがこの書籍のテーマを分析し、あなたに合ったキャリアパスを提案します。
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
          {info.previewLink && (
            <a href={info.previewLink} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="w-full" data-testid="button-preview">
                <ExternalLink className="w-4 h-4 mr-2" />
                Google Booksで見る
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
