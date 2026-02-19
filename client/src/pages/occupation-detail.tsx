import { useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import {
  Briefcase, GraduationCap, Building2, Sparkles, Loader2, LogIn,
  ArrowRight, Award, TrendingUp, BookOpen, ChevronRight, Banknote
} from "lucide-react";

export default function OccupationDetail() {
  const [, params] = useRoute("/occupation/:nameJa/:name");
  const nameJa = params?.nameJa ? decodeURIComponent(params.nameJa) : "";
  const name = params?.name ? decodeURIComponent(params.name) : "";
  const { isAuthenticated } = useAuth();
  const hasTriggered = useRef(false);

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/analyze-occupation", { nameJa, name });
      return res.json();
    },
  });

  useEffect(() => {
    if (isAuthenticated && nameJa && !hasTriggered.current && !analyzeMutation.data && !analyzeMutation.isPending) {
      hasTriggered.current = true;
      analyzeMutation.mutate();
    }
  }, [isAuthenticated, nameJa]);

  const data = analyzeMutation.data;
  const isPending = analyzeMutation.isPending;

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            <Link href="/explore" className="hover:text-foreground transition-colors" data-testid="link-back-explore">
              探索する
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span>職業詳細</span>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Briefcase className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="font-serif text-2xl md:text-3xl font-bold" data-testid="text-occupation-title">{nameJa}</h1>
              {name && <p className="text-muted-foreground text-sm" data-testid="text-occupation-name-en">{name}</p>}
            </div>
          </div>
        </motion.div>

        {!data && !isPending && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {isAuthenticated ? (
              <Card className="p-8 text-center" data-testid="card-analyze-cta">
                <Sparkles className="w-10 h-10 text-primary mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">この職業の詳細を分析</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  AIが「{nameJa}」のなり方、必要なスキル・資格、関連するスクールや企業を詳しく分析します。
                </p>
                <Button onClick={() => analyzeMutation.mutate()} data-testid="button-analyze-occupation">
                  <Sparkles className="w-4 h-4 mr-2" />
                  詳細を分析する
                </Button>
              </Card>
            ) : (
              <Card className="p-8 text-center" data-testid="card-login-cta">
                <Sparkles className="w-10 h-10 text-primary mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">この職業の詳細を分析</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  ログインすると、AIが「{nameJa}」の詳しいキャリア情報を表示します。
                </p>
                <a href="/api/login">
                  <Button data-testid="button-login-to-analyze">
                    <LogIn className="w-4 h-4 mr-2" />
                    ログインして分析する
                  </Button>
                </a>
              </Card>
            )}
          </motion.div>
        )}

        {isPending && (
          <div className="space-y-4">
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                <span className="text-muted-foreground">AIが職業情報を分析中...</span>
              </div>
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-3/4 mb-2" />
              <Skeleton className="h-4 w-5/6" />
            </Card>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Skeleton className="h-48 rounded-md" />
              <Skeleton className="h-48 rounded-md" />
            </div>
          </div>
        )}

        {data && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {data.overview && (
              <Card className="p-6" data-testid="card-overview">
                <h2 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  概要
                </h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{data.overview}</p>
              </Card>
            )}

            {data.salary && (
              <Card className="p-6" data-testid="card-salary">
                <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <Banknote className="w-5 h-5 text-primary" />
                  年収の目安
                </h2>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: "初任給・新卒", value: data.salary.entry },
                    { label: "中堅（5〜10年）", value: data.salary.mid },
                    { label: "シニア（10年〜）", value: data.salary.senior },
                  ].map((item) => (
                    <div key={item.label} className="text-center p-3 bg-muted/50 rounded-md">
                      <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                      <p className="font-semibold text-sm">{item.value}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {data.howToBecome?.length > 0 && (
              <Card className="p-6" data-testid="card-how-to-become">
                <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <ArrowRight className="w-5 h-5 text-primary" />
                  なり方・キャリアパス
                </h2>
                <div className="space-y-4">
                  {data.howToBecome.map((step: any) => (
                    <div key={step.step} className="flex gap-4" data-testid={`text-step-${step.step}`}>
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                        {step.step}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">{step.title}</p>
                        <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {data.requiredSkills?.length > 0 && (
                <Card className="p-6" data-testid="card-skills">
                  <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    必要なスキル
                  </h2>
                  <div className="space-y-3">
                    {data.requiredSkills.map((skill: any, idx: number) => (
                      <div key={idx} data-testid={`text-skill-${idx}`}>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-sm">{skill.name}</span>
                          <Badge variant={skill.level === "必須" ? "default" : "secondary"} className="text-xs">
                            {skill.level}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{skill.description}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {data.qualifications?.length > 0 && (
                <Card className="p-6" data-testid="card-qualifications">
                  <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <Award className="w-5 h-5 text-primary" />
                    関連する資格
                  </h2>
                  <div className="space-y-3">
                    {data.qualifications.map((qual: any, idx: number) => (
                      <div key={idx} data-testid={`text-qual-${idx}`}>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-sm">{qual.name}</span>
                          <Badge variant="outline" className="text-xs">
                            難易度: {qual.difficulty}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{qual.description}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>

            {data.relatedSchools?.length > 0 && (
              <Card className="p-6" data-testid="card-schools">
                <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  関連するスクール・教育機関
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.relatedSchools.map((school: any, idx: number) => (
                    <div key={idx} className="p-3 bg-muted/50 rounded-md" data-testid={`card-school-${idx}`}>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-medium text-sm">{school.name}</span>
                        <Badge variant="secondary" className="text-xs">{school.type}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{school.description}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {data.relatedCompanies?.length > 0 && (
              <Card className="p-6" data-testid="card-companies">
                <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-primary" />
                  関連する企業
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.relatedCompanies.map((company: any, idx: number) => (
                    <div key={idx} className="p-3 bg-muted/50 rounded-md" data-testid={`card-company-${idx}`}>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-medium text-sm">{company.name}</span>
                        <Badge variant="secondary" className="text-xs">{company.type}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-1">{company.description}</p>
                      <p className="text-xs text-muted-foreground/70">{company.industry}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {data.outlook && (
              <Card className="p-6" data-testid="card-outlook">
                <h2 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  将来の展望
                </h2>
                <p className="text-muted-foreground">{data.outlook}</p>
              </Card>
            )}

            <Card className="p-4" data-testid="card-quick-actions">
              <div className="flex flex-wrap gap-2">
                <Link href="/explore">
                  <Button variant="outline" data-testid="button-browse-more">
                    <BookOpen className="w-4 h-4 mr-2" />
                    もっと物語を探す
                  </Button>
                </Link>
                <Link href="/recommendations">
                  <Button variant="outline" data-testid="button-recommendations">
                    <Sparkles className="w-4 h-4 mr-2" />
                    おすすめを見る
                  </Button>
                </Link>
              </div>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
