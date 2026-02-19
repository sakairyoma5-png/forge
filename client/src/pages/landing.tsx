import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { posterUrl, backdropUrl } from "@/lib/tmdb";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Building2, BookOpen, Compass, TrendingUp, Film, Sun, Moon, LogIn, Users } from "lucide-react";
import { useTheme } from "@/components/theme-provider";

export default function Landing() {
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: curated } = useQuery<any>({
    queryKey: ["/api/tmdb/curated"],
  });

  const { data: curatedBooks } = useQuery<any>({
    queryKey: ["/api/books/curated"],
  });

  const { data: curatedPeople } = useQuery<any>({
    queryKey: ["/api/people/curated"],
  });

  const movies = curated?.results?.slice(0, 6) || [];
  const heroMovie = curated?.results?.[0];
  const books = curatedBooks?.items?.slice(0, 6) || [];
  const people = curatedPeople?.results?.slice(0, 6) || [];

  return (
    <div className="min-h-screen">
      <div className="relative h-[85vh] flex items-center overflow-hidden">
        {heroMovie?.backdrop_path && (
          <img
            src={backdropUrl(heroMovie.backdrop_path, "original")}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-transparent" />

        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleTheme} className="text-white" data-testid="button-landing-theme-toggle">
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
          {!authLoading && !isAuthenticated && (
            <a href="/api/login">
              <Button variant="outline" className="text-white backdrop-blur-sm bg-white/10 border-white/20" data-testid="button-landing-login">
                <LogIn className="w-4 h-4 mr-2" />
                ログイン
              </Button>
            </a>
          )}
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <h1 className="font-serif text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Forge
            </h1>
            <p className="text-lg md:text-xl text-gray-300 mb-8 leading-relaxed">
              あなたの心を動かす物語から、次のキャリアを見つけよう。
              映画、書籍、実在の人物 ── AIがあなたの興味と実際の機会をつなぎます。
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/explore">
                <Button size="lg" data-testid="button-explore">
                  <Compass className="w-4 h-4 mr-2" />
                  探索をはじめる
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">Forgeの仕組み</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            あなたの興味が、あなたの可能性を教えてくれる。AIがインスピレーションと居場所をつなぎます。
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          {[
            { icon: Film, title: "物語を探索する", desc: "心に響く映画、書籍、実在の人物を自由にブラウズしましょう。" },
            { icon: Sparkles, title: "AIが分析する", desc: "AIがあなたの興味を読み取り、キャリア分野や業界にマッピングします。" },
            { icon: TrendingUp, title: "道を発見する", desc: "あなたのプロフィールに合ったインターンシップ、コース、プログラムが見つかります。" },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
            >
              <Card className="p-6 text-center h-full">
                <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {movies.length > 0 && (
          <div className="mb-20">
            <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Film className="w-5 h-5 text-primary" />
                  <h2 className="font-serif text-3xl font-bold">キャリアに効く映画</h2>
                </div>
                <p className="text-muted-foreground">ビジネス・キャリアのヒントが詰まった厳選作品</p>
              </div>
              <Link href="/explore">
                <Button variant="outline" data-testid="button-view-all-movies">
                  すべて見る <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {movies.map((movie: any, i: number) => (
                <motion.div
                  key={movie.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Link href={`/story/${movie.id}`}>
                    <div className="group cursor-pointer" data-testid={`card-movie-${movie.id}`}>
                      <div className="aspect-[2/3] rounded-md overflow-hidden mb-2">
                        {movie.poster_path ? (
                          <img
                            src={posterUrl(movie.poster_path, "w342")}
                            alt={movie.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full bg-muted flex items-center justify-center">
                            <Film className="w-8 h-8 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <h3 className="text-sm font-medium truncate">{movie.title}</h3>
                      <p className="text-xs text-muted-foreground">
                        {movie.release_date?.split("-")[0]}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {books.length > 0 && (
          <div className="mb-20">
            <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  <h2 className="font-serif text-3xl font-bold">キャリアに効く書籍</h2>
                </div>
                <p className="text-muted-foreground">思考力・ビジネス力を磨く名著たち</p>
              </div>
              <Link href="/explore">
                <Button variant="outline" data-testid="button-view-all-books">
                  すべて見る <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {books.map((book: any, i: number) => {
                const info = book.volumeInfo;
                const thumbnail = info?.imageLinks?.thumbnail || info?.imageLinks?.smallThumbnail;
                return (
                  <motion.div
                    key={book.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                  >
                    <Link href={`/book/${book.id}`}>
                      <div className="group cursor-pointer" data-testid={`card-book-${book.id}`}>
                        <div className="aspect-[2/3] rounded-md overflow-hidden mb-2">
                          {thumbnail ? (
                            <img
                              src={thumbnail.replace("http:", "https:")}
                              alt={info?.title}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full bg-muted flex items-center justify-center">
                              <BookOpen className="w-8 h-8 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <h3 className="text-sm font-medium truncate">{info?.title}</h3>
                        <p className="text-xs text-muted-foreground truncate">
                          {info?.authors?.join(", ")}
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {people.length > 0 && (
          <div className="mb-20">
            <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-5 h-5 text-primary" />
                  <h2 className="font-serif text-3xl font-bold">注目のビジネスリーダー</h2>
                </div>
                <p className="text-muted-foreground">時代を切り拓いた起業家・経営者たち</p>
              </div>
              <Link href="/explore">
                <Button variant="outline" data-testid="button-view-all-people">
                  すべて見る <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {people.map((person: any, i: number) => (
                <motion.div
                  key={person.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Link href={`/person/${person.id}`}>
                    <div className="group cursor-pointer" data-testid={`card-person-${person.id}`}>
                      <div className="aspect-[1/1] rounded-md overflow-hidden mb-2">
                        {person.thumbnail ? (
                          <img
                            src={person.thumbnail}
                            alt={person.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full bg-muted flex items-center justify-center">
                            <Users className="w-8 h-8 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <h3 className="text-sm font-medium truncate">{person.title}</h3>
                      <p className="text-xs text-muted-foreground truncate">
                        {person.description}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Card className="p-8 md:p-12 text-center">
            <Building2 className="w-10 h-10 text-primary mx-auto mb-4" />
            <h2 className="font-serif text-2xl md:text-3xl font-bold mb-3">企業の方へ</h2>
            <p className="text-muted-foreground max-w-xl mx-auto mb-6">
              インターンシップ、コース、プログラムを登録しましょう。AIがあなたの提供する機会を、興味がマッチするユーザーにおすすめします。
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/company/register">
                <Button data-testid="button-register-company">
                  企業登録はこちら
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </Card>
        </motion.div>
      </div>

      <footer className="border-t py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">Forge - 物語からキャリアを発見</p>
          <div className="flex gap-4">
            <Link href="/explore" className="text-sm text-muted-foreground hover:text-foreground transition-colors">探索する</Link>
            <Link href="/company/register" className="text-sm text-muted-foreground hover:text-foreground transition-colors">企業の方へ</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
