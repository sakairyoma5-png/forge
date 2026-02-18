import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import { MapPin, ExternalLink, Briefcase, GraduationCap, Layers, Compass, LogIn } from "lucide-react";
import type { CompanyOffering } from "@shared/schema";

const TYPE_ICONS: Record<string, any> = {
  internship: Briefcase,
  course: GraduationCap,
  program: Layers,
};

const TYPE_LABELS: Record<string, string> = {
  internship: "インターンシップ",
  course: "コース",
  program: "プログラム",
};

export default function Recommendations() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: offerings, isLoading } = useQuery<CompanyOffering[]>({
    queryKey: ["/api/recommendations"],
    enabled: isAuthenticated,
  });

  if (!authLoading && !isAuthenticated) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <Card className="p-12 text-center" data-testid="card-login-required">
            <Compass className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">ログインが必要です</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              おすすめを表示するにはログインしてください。あなたの興味に基づいてキャリア機会をマッチングします。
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
          <h1 className="font-serif text-2xl font-bold" data-testid="text-page-title">あなたへのおすすめ</h1>
          <p className="text-sm text-muted-foreground mt-1">
            あなたが探索した物語に基づいて、興味にマッチする機会を提案します
          </p>
        </div>

        {isLoading || authLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-40 rounded-md" />
            ))}
          </div>
        ) : !offerings || offerings.length === 0 ? (
          <Card className="p-12 text-center" data-testid="card-empty-state">
            <Compass className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">おすすめはまだありません</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              映画や物語を探索し、AI分析機能を使ってみてください。あなたの興味に基づいてキャリア機会をマッチングします。
            </p>
            <Link href="/explore">
              <Button data-testid="button-start-exploring">
                探索をはじめる
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-4">
            {offerings.map((offering, i) => {
              const Icon = TYPE_ICONS[offering.offeringType] || Briefcase;
              return (
                <motion.div
                  key={offering.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Card className="p-5 hover-elevate" data-testid={`card-offering-${offering.id}`}>
                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3 flex-wrap">
                          <div>
                            <h3 className="font-semibold" data-testid={`text-offering-title-${offering.id}`}>{offering.title}</h3>
                            <p className="text-sm text-muted-foreground" data-testid={`text-company-name-${offering.id}`}>{offering.companyName}</p>
                          </div>
                          <Badge variant="outline" className="text-xs flex-shrink-0">
                            {TYPE_LABELS[offering.offeringType] || offering.offeringType}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-2" data-testid={`text-offering-desc-${offering.id}`}>{offering.description}</p>
                        <div className="flex flex-wrap items-center gap-3 mt-3">
                          {offering.location && (
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="w-3 h-3" /> {offering.location}
                            </span>
                          )}
                          {offering.isRemote && (
                            <Badge variant="secondary" className="text-xs">リモート可</Badge>
                          )}
                          {offering.careerFields?.map((f) => (
                            <Badge key={f} variant="outline" className="text-xs capitalize">{f}</Badge>
                          ))}
                        </div>
                        {offering.applicationUrl && (
                          <a href={offering.applicationUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block">
                            <Button variant="outline" size="sm" data-testid={`button-apply-${offering.id}`}>
                              応募する <ExternalLink className="w-3 h-3 ml-1" />
                            </Button>
                          </a>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
