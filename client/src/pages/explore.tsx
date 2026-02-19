import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { posterUrl } from "@/lib/tmdb";
import { motion } from "framer-motion";
import { Search, Film, Star, BookOpen, User } from "lucide-react";

type Tab = "movies" | "books" | "people";

export default function Explore() {
  const [tab, setTab] = useState<Tab>("movies");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  const { data: trending, isLoading: trendingLoading } = useQuery<any>({
    queryKey: ["/api/tmdb/trending"],
    enabled: tab === "movies",
  });

  const { data: searchResults, isLoading: searchLoading } = useQuery<any>({
    queryKey: ["/api/tmdb/search", activeSearch],
    queryFn: async () => {
      const res = await fetch(`/api/tmdb/search?q=${encodeURIComponent(activeSearch)}`);
      if (!res.ok) throw new Error("Search failed");
      return res.json();
    },
    enabled: tab === "movies" && !!activeSearch,
  });

  const { data: curatedBooks, isLoading: curatedBooksLoading } = useQuery<any>({
    queryKey: ["/api/books/curated"],
    enabled: tab === "books",
  });

  const { data: bookSearchResults, isLoading: bookSearchLoading } = useQuery<any>({
    queryKey: ["/api/books/search", activeSearch],
    queryFn: async () => {
      const res = await fetch(`/api/books/search?q=${encodeURIComponent(activeSearch)}`);
      if (!res.ok) throw new Error("Search failed");
      return res.json();
    },
    enabled: tab === "books" && !!activeSearch,
  });

  const { data: curatedPeople, isLoading: curatedPeopleLoading } = useQuery<any>({
    queryKey: ["/api/people/curated"],
    enabled: tab === "people",
  });

  const { data: peopleSearchResults, isLoading: peopleSearchLoading } = useQuery<any>({
    queryKey: ["/api/people/search", activeSearch],
    queryFn: async () => {
      const res = await fetch(`/api/people/search?q=${encodeURIComponent(activeSearch)}`);
      if (!res.ok) throw new Error("Search failed");
      return res.json();
    },
    enabled: tab === "people" && !!activeSearch,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchQuery.trim());
  };

  const handleTabChange = (newTab: Tab) => {
    setTab(newTab);
    setSearchQuery("");
    setActiveSearch("");
  };

  const movies = activeSearch
    ? searchResults?.results || []
    : trending?.results || [];

  const books = activeSearch
    ? bookSearchResults?.items || []
    : curatedBooks?.items || [];

  const people = activeSearch
    ? peopleSearchResults?.results || []
    : curatedPeople?.results || [];

  const isMoviesLoading = activeSearch ? searchLoading : trendingLoading;
  const isBooksLoading = activeSearch ? bookSearchLoading : curatedBooksLoading;
  const isPeopleLoading = activeSearch ? peopleSearchLoading : curatedPeopleLoading;
  const isLoading = tab === "movies" ? isMoviesLoading : tab === "books" ? isBooksLoading : isPeopleLoading;

  const searchPlaceholders: Record<Tab, string> = {
    movies: "映画を検索...",
    books: "書籍を検索...",
    people: "人物を検索...",
  };

  const sectionTitles: Record<Tab, string> = {
    movies: "今週のトレンド",
    books: "キャリアに効くおすすめ書籍",
    people: "キャリアに学べる人物",
  };

  return (
    <div className="p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-6 flex-wrap">
          <div className="flex-1 min-w-0">
            <h1 className="font-serif text-2xl font-bold" data-testid="text-page-title">物語を探索する</h1>
            <p className="text-sm text-muted-foreground mt-1">
              気になる作品や人物をクリックして、キャリアパスを発見しましょう
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-6 flex-wrap">
          <div className="flex gap-1 p-1 bg-muted rounded-md">
            <Button
              variant={tab === "movies" ? "default" : "ghost"}
              size="sm"
              onClick={() => handleTabChange("movies")}
              data-testid="button-tab-movies"
            >
              <Film className="w-4 h-4 mr-2" />
              映画
            </Button>
            <Button
              variant={tab === "books" ? "default" : "ghost"}
              size="sm"
              onClick={() => handleTabChange("books")}
              data-testid="button-tab-books"
            >
              <BookOpen className="w-4 h-4 mr-2" />
              書籍
            </Button>
            <Button
              variant={tab === "people" ? "default" : "ghost"}
              size="sm"
              onClick={() => handleTabChange("people")}
              data-testid="button-tab-people"
            >
              <User className="w-4 h-4 mr-2" />
              人物
            </Button>
          </div>
          <form onSubmit={handleSearch} className="flex gap-2 flex-1 sm:flex-initial sm:w-72">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder={searchPlaceholders[tab]}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />
            </div>
            <Button type="submit" data-testid="button-search">検索</Button>
          </form>
        </div>

        <div className="mb-4">
          <h2 className="text-lg font-semibold" data-testid="text-section-title">
            {activeSearch
              ? `「${activeSearch}」の検索結果`
              : sectionTitles[tab]
            }
          </h2>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i}>
                <Skeleton className="aspect-[2/3] rounded-md mb-2" />
                <Skeleton className="h-4 w-3/4 mb-1" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : tab === "movies" ? (
          movies.length === 0 ? (
            <div className="text-center py-20" data-testid="text-no-results">
              <Film className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">結果が見つかりませんでした。別のキーワードで検索してみてください。</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {movies.map((movie: any, i: number) => (
                <motion.div
                  key={movie.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Link href={`/story/${movie.id}`}>
                    <div className="group cursor-pointer" data-testid={`card-movie-${movie.id}`}>
                      <div className="aspect-[2/3] rounded-md overflow-hidden mb-2 bg-muted">
                        {movie.poster_path ? (
                          <img
                            src={posterUrl(movie.poster_path, "w342")}
                            alt={movie.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Film className="w-8 h-8 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <h3 className="text-sm font-medium truncate" data-testid={`text-movie-title-${movie.id}`}>{movie.title}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        {movie.vote_average > 0 && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground" data-testid={`text-rating-${movie.id}`}>
                            <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                            {movie.vote_average.toFixed(1)}
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {movie.release_date?.split("-")[0]}
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )
        ) : tab === "books" ? (
          books.length === 0 ? (
            <div className="text-center py-20" data-testid="text-no-results">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">結果が見つかりませんでした。別のキーワードで検索してみてください。</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {books.map((book: any, i: number) => {
                const info = book.volumeInfo;
                const thumbnail = info?.imageLinks?.thumbnail || info?.imageLinks?.smallThumbnail;
                return (
                  <motion.div
                    key={book.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Link href={`/book/${book.id}`}>
                      <div className="group cursor-pointer" data-testid={`card-book-${book.id}`}>
                        <div className="aspect-[2/3] rounded-md overflow-hidden mb-2 bg-muted">
                          {thumbnail ? (
                            <img
                              src={thumbnail.replace("http:", "https:")}
                              alt={info?.title}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <BookOpen className="w-8 h-8 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <h3 className="text-sm font-medium line-clamp-2" data-testid={`text-book-title-${book.id}`}>{info?.title}</h3>
                        <p className="text-xs text-muted-foreground truncate mt-1">
                          {info?.authors?.join(", ")}
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )
        ) : (
          people.length === 0 ? (
            <div className="text-center py-20" data-testid="text-no-results">
              <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">結果が見つかりませんでした。別のキーワードで検索してみてください。</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {people.map((person: any, i: number) => (
                <motion.div
                  key={person.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Link href={`/person/${person.id}`}>
                    <div className="group cursor-pointer" data-testid={`card-person-${person.id}`}>
                      <div className="aspect-[2/3] rounded-md overflow-hidden mb-2 bg-muted">
                        {person.thumbnail ? (
                          <img
                            src={person.thumbnail}
                            alt={person.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <User className="w-8 h-8 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <h3 className="text-sm font-medium line-clamp-2" data-testid={`text-person-title-${person.id}`}>{person.title}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                        {person.description || person.snippet || ""}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}
