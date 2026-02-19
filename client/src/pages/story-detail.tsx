import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { posterUrl, backdropUrl } from "@/lib/tmdb";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import { Sparkles, Star, Clock, BookOpen, Loader2, LogIn, Briefcase } from "lucide-react";
import { useTrackView } from "@/hooks/use-track-view";

export default function StoryDetail() {
  const [, params] = useRoute("/story/:tmdbId");
  const tmdbId = params?.tmdbId;
  const { isAuthenticated } = useAuth();

  const { data: movie, isLoading } = useQuery<any>({
    queryKey: ["/api/tmdb/movie", tmdbId],
    enabled: !!tmdbId,
  });

  useTrackView("movie", tmdbId, movie?.title, movie?.poster_path ? `https://image.tmdb.org/t/p/w185${movie.poster_path}` : null);

  const importMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/stories/import-tmdb", { tmdbId: parseInt(tmdbId!) });
      return res.json();
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: async (storyId: number) => {
      const res = await apiRequest("POST", "/api/analyze-story", { storyId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/interest-scores"] });
    },
  });

  const handleAnalyze = async () => {
    const story = await importMutation.mutateAsync();
    await analyzeMutation.mutateAsync(story.id);
  };

  const analysis = analyzeMutation.data;
  const isPending = importMutation.isPending || analyzeMutation.isPending;

  if (isLoading) {
    return (
      <div>
        <Skeleton className="h-[50vh] w-full" />
        <div className="max-w-4xl mx-auto px-6 py-8">
          <Skeleton className="h-8 w-1/2 mb-4" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    );
  }

  if (!movie) return null;

  const year = movie.release_date?.split("-")[0];
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}時間${movie.runtime % 60}分` : null;
  const director = movie.credits?.crew?.find((c: any) => c.job === "Director");

  return (
    <div>
      <div className="relative h-[40vh] md:h-[50vh]">
        {movie.backdrop_path && (
          <img
            src={backdropUrl(movie.backdrop_path, "original")}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-transparent to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 z-10">
          <div className="max-w-4xl mx-auto px-6 pb-8 flex gap-6 items-end flex-wrap">
            {movie.poster_path && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="hidden md:block w-36 flex-shrink-0"
              >
                <img
                  src={posterUrl(movie.poster_path, "w342")}
                  alt={movie.title}
                  className="w-full rounded-md shadow-2xl"
                  data-testid="img-poster"
                />
              </motion.div>
            )}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex-1 min-w-0"
            >
              <h1 className="font-serif text-3xl md:text-4xl font-bold text-white mb-3" data-testid="text-movie-title">{movie.title}</h1>
              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-300">
                {year && <span data-testid="text-year">{year}</span>}
                {runtime && (
                  <span className="flex items-center gap-1" data-testid="text-runtime">
                    <Clock className="w-3 h-3" /> {runtime}
                  </span>
                )}
                {movie.vote_average > 0 && (
                  <span className="flex items-center gap-1" data-testid="text-rating">
                    <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                    {movie.vote_average.toFixed(1)}
                  </span>
                )}
                {director && <span data-testid="text-director">監督: {director.name}</span>}
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {movie.genres?.map((g: any) => (
                  <Badge key={g.id} variant="secondary" className="bg-white/10 text-white border-none text-xs">
                    {g.name}
                  </Badge>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div>
              <h2 className="font-semibold text-lg mb-3">あらすじ</h2>
              <p className="text-muted-foreground leading-relaxed" data-testid="text-overview">{movie.overview}</p>
            </div>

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
                        <Badge key={tag} variant="outline" className="text-xs capitalize" data-testid={`badge-tag-${tag}`}>{tag}</Badge>
                      ))}
                    </div>
                  )}
                </Card>
                {analysis.occupations?.length > 0 && (
                  <Card className="p-6" data-testid="card-occupations">
                    <div className="flex items-center gap-2 mb-4">
                      <Briefcase className="w-5 h-5 text-primary" />
                      <h2 className="font-semibold text-lg">登場する職業</h2>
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
                  AIがこの映画のテーマを分析し、関連するキャリアパス、業界、スキルを明らかにします。
                </p>
                <Button onClick={handleAnalyze} disabled={isPending} data-testid="button-analyze">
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
                  ログインすると、AIがこの映画のテーマを分析し、あなたに合ったキャリアパスを提案します。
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
            {movie.credits?.cast?.slice(0, 8).length > 0 && (
              <Card className="p-4" data-testid="card-cast">
                <h3 className="font-semibold mb-3 text-sm">主要キャスト</h3>
                <div className="space-y-2">
                  {movie.credits.cast.slice(0, 8).map((person: any) => (
                    <div key={person.id} className="flex items-center gap-2" data-testid={`text-cast-${person.id}`}>
                      <div className="w-8 h-8 rounded-full bg-muted flex-shrink-0 overflow-hidden">
                        {person.profile_path ? (
                          <img
                            src={posterUrl(person.profile_path, "w185")}
                            alt={person.name}
                            className="w-full h-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{person.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{person.character}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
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
    </div>
  );
}
