import { useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";

export function useTrackView(
  contentType: string,
  contentId: string | undefined,
  title: string | undefined,
  thumbnail?: string | null,
  metadata?: Record<string, any>
) {
  const { isAuthenticated } = useAuth();
  const trackedId = useRef<string | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/view-history", {
        contentType,
        contentId,
        title,
        thumbnail: thumbnail || null,
        metadata: metadata || null,
      });
    },
  });

  useEffect(() => {
    if (isAuthenticated && contentId && title && trackedId.current !== contentId) {
      trackedId.current = contentId;
      mutation.mutate();
    }
  }, [isAuthenticated, contentId, title]);
}
