import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { BlogPost } from "../backend.d";
import {
  useCreatePost,
  useDeletePost,
  useUpdatePost,
} from "../hooks/useQueries";

interface AdminPostModalProps {
  open: boolean;
  onClose: () => void;
  editPost?: BlogPost | null;
}

export function AdminPostModal({
  open,
  onClose,
  editPost,
}: AdminPostModalProps) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [tags, setTags] = useState("");
  const [categories, setCategories] = useState("");

  const createPost = useCreatePost();
  const updatePost = useUpdatePost();
  const deletePost = useDeletePost();

  const isEditing = !!editPost;
  const isPending = createPost.isPending || updatePost.isPending;

  useEffect(() => {
    if (editPost) {
      setTitle(editPost.title);
      setAuthor(editPost.author);
      setDescription(editPost.description);
      setVideoUrl(editPost.videoUrl);
      setTags(editPost.tags.join(", "));
      setCategories(editPost.categories.join(", "));
    } else {
      setTitle("");
      setAuthor("");
      setDescription("");
      setVideoUrl("");
      setTags("");
      setCategories("");
    }
  }, [editPost]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const tagsArr = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const catsArr = categories
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    try {
      if (isEditing && editPost) {
        await updatePost.mutateAsync({
          id: editPost.id,
          title,
          author,
          description,
          videoUrl,
          tags: tagsArr,
          categories: catsArr,
        });
        toast.success("Post updated!");
      } else {
        await createPost.mutateAsync({
          title,
          author,
          description,
          videoUrl,
          tags: tagsArr,
          categories: catsArr,
        });
        toast.success("Post created!");
      }
      onClose();
    } catch (_err) {
      toast.error(
        isEditing ? "Failed to update post" : "Failed to create post",
      );
    }
  };

  const handleDelete = async () => {
    if (!editPost) return;
    try {
      await deletePost.mutateAsync(editPost.id);
      toast.success("Post deleted");
      onClose();
    } catch {
      toast.error("Failed to delete post");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        data-ocid="admin.dialog"
        className="sm:max-w-[500px] bg-[oklch(0.11_0.008_260)] border-[oklch(0.25_0.02_196/0.4)] text-foreground max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-bold tracking-tight text-foreground">
            {isEditing ? "Edit Post" : "New Post"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label
              htmlFor="post-title"
              className="text-muted-foreground text-xs uppercase tracking-wider"
            >
              Title
            </Label>
            <Input
              id="post-title"
              data-ocid="admin.input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Morning Routine Hacks"
              required
              className="bg-[oklch(0.14_0.01_260)] border-[oklch(0.25_0.02_196/0.3)] focus:border-primary text-foreground"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="post-author"
              className="text-muted-foreground text-xs uppercase tracking-wider"
            >
              Author
            </Label>
            <Input
              id="post-author"
              data-ocid="admin.input"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Alex Rivera"
              required
              className="bg-[oklch(0.14_0.01_260)] border-[oklch(0.25_0.02_196/0.3)] focus:border-primary text-foreground"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="post-desc"
              className="text-muted-foreground text-xs uppercase tracking-wider"
            >
              Description
            </Label>
            <Textarea
              id="post-desc"
              data-ocid="admin.textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A short compelling description..."
              required
              rows={3}
              className="bg-[oklch(0.14_0.01_260)] border-[oklch(0.25_0.02_196/0.3)] focus:border-primary text-foreground resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="post-video"
              className="text-muted-foreground text-xs uppercase tracking-wider"
            >
              Video URL
            </Label>
            <Input
              id="post-video"
              data-ocid="admin.input"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://www.youtube.com/embed/..."
              required
              className="bg-[oklch(0.14_0.01_260)] border-[oklch(0.25_0.02_196/0.3)] focus:border-primary text-foreground"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="post-tags"
              className="text-muted-foreground text-xs uppercase tracking-wider"
            >
              Tags{" "}
              <span className="text-muted-foreground/60 normal-case">
                (comma separated)
              </span>
            </Label>
            <Input
              id="post-tags"
              data-ocid="admin.input"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="lifestyle, morning, habits"
              className="bg-[oklch(0.14_0.01_260)] border-[oklch(0.25_0.02_196/0.3)] focus:border-primary text-foreground"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="post-cats"
              className="text-muted-foreground text-xs uppercase tracking-wider"
            >
              Categories{" "}
              <span className="text-muted-foreground/60 normal-case">
                (comma separated)
              </span>
            </Label>
            <Input
              id="post-cats"
              data-ocid="admin.input"
              value={categories}
              onChange={(e) => setCategories(e.target.value)}
              placeholder="Lifestyle, Health"
              className="bg-[oklch(0.14_0.01_260)] border-[oklch(0.25_0.02_196/0.3)] focus:border-primary text-foreground"
            />
          </div>

          <DialogFooter className="flex flex-row items-center justify-between gap-2 pt-2">
            {isEditing && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    data-ocid="admin.delete_button"
                    disabled={deletePost.isPending}
                    className="gap-1.5"
                  >
                    {deletePost.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-[oklch(0.11_0.008_260)] border-[oklch(0.25_0.02_196/0.4)]">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this post?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. The post will be permanently
                      removed.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel
                      data-ocid="admin.cancel_button"
                      className="bg-[oklch(0.16_0.012_260)] border-[oklch(0.25_0.02_196/0.3)]"
                    >
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      data-ocid="admin.confirm_button"
                      onClick={handleDelete}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
            <div className="flex gap-2 ml-auto">
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-ocid="admin.cancel_button"
                onClick={onClose}
                className="border-[oklch(0.25_0.02_196/0.4)] hover:bg-[oklch(0.16_0.012_260)]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                data-ocid="admin.submit_button"
                disabled={isPending}
                className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5"
              >
                {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {isEditing ? "Save Changes" : "Publish"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
