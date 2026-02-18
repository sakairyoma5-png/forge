import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getSessionId } from "@/lib/session";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, ExternalLink, Briefcase, GraduationCap, Layers, Compass } from "lucide-react";
import type { CompanyOffering } from "@shared/schema";

const TYPE_ICONS: Record<string, any> = {
  internship: Briefcase,
  course: GraduationCap,
  program: Layers,
};

export default function Recommendations() {
  const sessionId = getSessionId();

  const { data: offerings, isLoading } = useQuery<CompanyOffering[]>({
    queryKey: ["/api/recommendations", sessionId],
  });

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-6">
        <div className="flex items-center gap-4 mb-8 flex-wrap">
          <Link href="/">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-bold">Your Recommendations</h1>
            <p className="text-sm text-muted-foreground">
              Opportunities matched to your interests based on stories you've explored
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-40 rounded-md" />
            ))}
          </div>
        ) : !offerings || offerings.length === 0 ? (
          <Card className="p-12 text-center">
            <Compass className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">No Recommendations Yet</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Explore movies and stories, then use the AI analysis feature. We'll match you with career opportunities based on your interests.
            </p>
            <Link href="/explore">
              <Button data-testid="button-start-exploring">
                Start Exploring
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
                            <h3 className="font-semibold">{offering.title}</h3>
                            <p className="text-sm text-muted-foreground">{offering.companyName}</p>
                          </div>
                          <Badge variant="outline" className="capitalize text-xs flex-shrink-0">
                            {offering.offeringType}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{offering.description}</p>
                        <div className="flex flex-wrap items-center gap-3 mt-3">
                          {offering.location && (
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="w-3 h-3" /> {offering.location}
                            </span>
                          )}
                          {offering.isRemote && (
                            <Badge variant="secondary" className="text-xs">Remote</Badge>
                          )}
                          {offering.careerFields?.map((f) => (
                            <Badge key={f} variant="outline" className="text-xs capitalize">{f}</Badge>
                          ))}
                        </div>
                        {offering.applicationUrl && (
                          <a href={offering.applicationUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block">
                            <Button variant="outline" size="sm" data-testid={`button-apply-${offering.id}`}>
                              Apply <ExternalLink className="w-3 h-3 ml-1" />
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
