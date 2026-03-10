import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface BlogPost {
    id: PostId;
    categories: Array<string>;
    title: string;
    views: bigint;
    createdAt: bigint;
    createdBy: Principal;
    tags: Array<Tag>;
    description: string;
    likedBy: Array<Principal>;
    author: string;
    likes: bigint;
    updatedAt: bigint;
    bannerImage?: ExternalBlob;
    videoUrl: string;
}
export type Tag = string;
export type PostId = bigint;
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createPost(title: string, author: string, description: string, videoUrl: string, tags: Array<Tag>, bannerImage: ExternalBlob | null, categories: Array<string>): Promise<PostId>;
    deletePost(id: PostId): Promise<void>;
    filterPostsByCategory(category: string, offset: bigint, limit: bigint): Promise<Array<BlogPost>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getPost(id: PostId): Promise<BlogPost>;
    getPosts(offset: bigint, limit: bigint): Promise<Array<BlogPost>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    hasLiked(postId: bigint): Promise<boolean>;
    isAdmin(): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    likePost(id: PostId): Promise<bigint>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    unlikePost(id: PostId): Promise<bigint>;
    updatePost(id: PostId, title: string, author: string, description: string, videoUrl: string, tags: Array<Tag>, bannerImage: ExternalBlob | null, categories: Array<string>): Promise<void>;
}
