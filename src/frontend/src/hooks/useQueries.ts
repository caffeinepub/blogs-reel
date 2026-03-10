import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BlogPost } from "../backend.d";
import { useActor } from "./useActor";

export function useGetPosts(limit = 20) {
  const { actor, isFetching } = useActor();
  return useQuery<BlogPost[]>({
    queryKey: ["posts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPosts(BigInt(0), BigInt(limit));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetPost(id: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<BlogPost>({
    queryKey: ["post", id.toString()],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getPost(id);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useHasLiked(postId: bigint, enabled: boolean) {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["hasLiked", postId.toString()],
    queryFn: async () => {
      if (!actor) return false;
      return actor.hasLiked(postId);
    },
    enabled: !!actor && !isFetching && enabled,
  });
}

export function useLikePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (postId: bigint) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.likePost(postId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["posts"] });
      void queryClient.invalidateQueries({ queryKey: ["hasLiked"] });
    },
  });
}

export function useUnlikePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (postId: bigint) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.unlikePost(postId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["posts"] });
      void queryClient.invalidateQueries({ queryKey: ["hasLiked"] });
    },
  });
}

export function useCreatePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      title: string;
      author: string;
      description: string;
      videoUrl: string;
      tags: string[];
      categories: string[];
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createPost(
        params.title,
        params.author,
        params.description,
        params.videoUrl,
        params.tags,
        null,
        params.categories,
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}

export function useUpdatePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      id: bigint;
      title: string;
      author: string;
      description: string;
      videoUrl: string;
      tags: string[];
      categories: string[];
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.updatePost(
        params.id,
        params.title,
        params.author,
        params.description,
        params.videoUrl,
        params.tags,
        null,
        params.categories,
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}

export function useDeletePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (postId: bigint) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.deletePost(postId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}
