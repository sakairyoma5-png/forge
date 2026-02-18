import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { posterUrl } from "@/lib/tmdb";
import { motion } from "framer-motion";
import { Search, Film, Star } from "lucide-react";

export default function Explore() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  const { data: trending, isLoading: trendingLoading } = useQuery<any>({
    queryKey: ["/api/tmdb/trending"],
  });

  const { data: searchResults, isLoading: searchLoading } = useQuery<any>({
    queryKey: ["/api/tmdb/search", activeSearch],
    queryFn: async () => {
      const res = await fetch(`/api/tmdb/search?q=${encodeURIComponent(activeSearch)}`);
      if (!res.ok) throw new Error("Search failed");
      return res.json();
    },
    enabled: !!activeSearch,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchQuery.trim());
  };

  const movies = activeSearch
    ? searchResults?.results || []
    : trending?.results || [];

  const isLoading = activeSearch ? searchLoading : trendingLoading;

  return (
    <div className="p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-8 flex-wrap">
          <div className="flex-1 min-w-0">
            <h1 className="font-serif text-2xl font-bold" data-testid="text-page-title">Explore Stories</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Click on any movie to discover career paths connected to its themes
            </p>
          </div>
          <form onSubmit={handleSearch} className="flex gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search movies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />
            </div>
            <Button type="submit" data-testid="button-search">Search</Button>
          </form>
        </div>

        <div className="mb-4">
          <h2 className="text-lg font-semibold" data-testid="text-section-title">
            {activeSearch ? `Results for "${activeSearch}"` : "Trending This Week"}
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
        ) : movies.length === 0 ? (
          <div className="text-center py-20" data-testid="text-no-results">
            <Film className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No results found. Try a different search.</p>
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
        )}
      </div>
    </div>
  );
}
