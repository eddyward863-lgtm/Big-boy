import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Image as ImageIcon,
  X,
  Trash2,
  Plus,
  Video,
  FileText,
  ChevronDown,
  Link2,
  Play,
  BarChart3,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { User } from "@shared/schema";
import type { Draft, MediaPreview, PostWithAuthor, PollOption } from "../types";
import { MAX_CHAR_COUNT, MAX_IMAGES, MAX_POLL_OPTIONS, MIN_POLL_OPTIONS } from "../constants";
import { getInitials } from "../hooks/utils";

interface CreatePostButtonProps {
  user: User | null | undefined;
  showComposeModal: boolean;
  setShowComposeModal: (show: boolean) => void;
  newPostContent: string;
  setNewPostContent: (content: string) => void;
  mediaPreviews: MediaPreview[];
  drafts: Draft[];
  showDrafts: boolean;
  setShowDrafts: (show: boolean) => void;
  showPollCreator: boolean;
  setShowPollCreator: (show: boolean) => void;
  pollOptions: PollOption[];
  pollDuration: number;
  setPollDuration: (duration: number) => void;
  addPollOption: () => void;
  removePollOption: (id: string) => void;
  updatePollOption: (id: string, text: string) => void;
  resetPoll: () => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  charCount: number;
  isOverLimit: boolean;
  charCountColor: string;
  onCreatePost: () => void;
  onSaveDraft: () => void;
  onLoadDraft: (draft: Draft) => void;
  onDeleteDraft: (id: string) => void;
  onMediaUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  removeMedia: (index: number) => void;
  createPostPending: boolean;
}

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sharePost: PostWithAuthor | null;
  onCopyLink: () => void;
}

function renderHighlightedText(text: string) {
  const parts = text.split(/([@#][\w]+)/g);
  return parts.map((part, index) => {
    if (part.startsWith('#')) {
      return (
        <span key={index} className="text-primary font-medium">
          {part}
        </span>
      );
    }
    if (part.startsWith('@')) {
      return (
        <span key={index} className="text-primary font-medium">
          {part}
        </span>
      );
    }
    return part;
  });
}

export function CreatePostButton({
  user,
  showComposeModal,
  setShowComposeModal,
  newPostContent,
  setNewPostContent,
  mediaPreviews,
  drafts,
  showDrafts,
  setShowDrafts,
  showPollCreator,
  setShowPollCreator,
  pollOptions,
  pollDuration,
  setPollDuration,
  addPollOption,
  removePollOption,
  updatePollOption,
  resetPoll,
  fileInputRef,
  charCount,
  isOverLimit,
  charCountColor,
  onCreatePost,
  onSaveDraft,
  onLoadDraft,
  onDeleteDraft,
  onMediaUpload,
  removeMedia,
  createPostPending,
}: CreatePostButtonProps) {
  return (
    <>
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
        onClick={() => setShowComposeModal(true)}
        className="fixed bottom-24 right-4 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center z-50 hover:bg-primary/90 transition-colors"
        data-testid="button-floating-compose"
      >
        <Plus className="h-6 w-6" />
      </motion.button>

      <AnimatePresence>
        {showComposeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background md:bg-black/50 md:flex md:items-start md:justify-center md:pt-12"
            data-testid="dialog-compose-post"
          >
            <motion.div
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="h-full w-full md:h-auto md:max-h-[90vh] md:w-[600px] md:rounded-xl bg-background flex flex-col overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b sticky top-0 bg-background z-10">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    if (newPostContent.trim()) {
                      onSaveDraft();
                    } else {
                      setShowComposeModal(false);
                      resetPoll();
                    }
                  }}
                  data-testid="button-close-composer"
                >
                  <X className="h-5 w-5" />
                </Button>

                <div className="flex items-center gap-2">
                  {drafts.length > 0 && (
                    <DropdownMenu open={showDrafts} onOpenChange={setShowDrafts}>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="gap-1"
                          data-testid="button-load-drafts"
                        >
                          <FileText className="h-4 w-4" />
                          Drafts ({drafts.length})
                          <ChevronDown className="h-3 w-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-72">
                        {drafts.map((draft) => (
                          <DropdownMenuItem
                            key={draft.id}
                            className="flex items-start gap-2 py-3"
                            onClick={() => onLoadDraft(draft)}
                          >
                            <div className="flex-1 min-w-0">
                              <p className="text-sm truncate">{draft.content}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {formatDistanceToNow(new Date(draft.createdAt), { addSuffix: true })}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 flex-shrink-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteDraft(draft.id);
                              }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}

                  <Button
                    onClick={onCreatePost}
                    disabled={createPostPending || (!newPostContent.trim() && mediaPreviews.length === 0 && !showPollCreator) || isOverLimit}
                    className="rounded-full px-5 font-semibold"
                    data-testid="button-post-submit"
                  >
                    {createPostPending ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <Send className="h-4 w-4" />
                      </motion.div>
                    ) : (
                      "Post"
                    )}
                  </Button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                <div className="flex gap-3">
                  <Avatar className="h-10 w-10 flex-shrink-0">
                    <AvatarImage src={user?.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary font-medium">
                      {getInitials(user?.firstName, user?.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="relative">
                      <Textarea
                        placeholder="What's happening?"
                        value={newPostContent}
                        onChange={(e) => setNewPostContent(e.target.value)}
                        className="resize-none border-0 bg-transparent focus-visible:ring-0 text-xl min-h-[150px] placeholder:text-muted-foreground/50"
                        autoFocus
                        data-testid="input-post-content"
                      />
                      {newPostContent && (
                        <div className="absolute inset-0 pointer-events-none text-xl p-3 whitespace-pre-wrap break-words opacity-0">
                          {renderHighlightedText(newPostContent)}
                        </div>
                      )}
                    </div>

                    <AnimatePresence>
                      {mediaPreviews.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className={`grid gap-2 mt-4 ${
                            mediaPreviews.length === 1 ? 'grid-cols-1' : 
                            mediaPreviews.length === 2 ? 'grid-cols-2' : 
                            mediaPreviews.length === 3 ? 'grid-cols-2' : 
                            'grid-cols-2'
                          }`}
                        >
                          {mediaPreviews.map((preview, index) => (
                            <motion.div
                              key={index}
                              className={`relative group ${
                                mediaPreviews.length === 3 && index === 0 ? 'row-span-2' : ''
                              } ${mediaPreviews.length === 1 ? 'aspect-video' : 'aspect-square'}`}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.8 }}
                            >
                              <div className="h-full w-full rounded-xl overflow-hidden ring-1 ring-border">
                                {preview.type === 'video' ? (
                                  <div className="h-full w-full bg-muted flex items-center justify-center relative">
                                    <video src={preview.url} className="h-full w-full object-cover" />
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                                      <Play className="h-8 w-8 text-white fill-white" />
                                    </div>
                                  </div>
                                ) : (
                                  <img
                                    src={preview.url}
                                    alt={`Preview ${index + 1}`}
                                    className="h-full w-full object-cover"
                                    loading="lazy"
                                  />
                                )}
                              </div>
                              <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                                onClick={() => removeMedia(index)}
                              >
                                <X className="h-3.5 w-3.5" />
                              </Button>
                            </motion.div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <AnimatePresence>
                      {showPollCreator && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-4 p-4 rounded-xl border bg-muted/30"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <span className="font-medium text-sm">Create Poll</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={resetPoll}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                          
                          <div className="space-y-2">
                            {pollOptions.map((option, index) => (
                              <div key={option.id} className="flex gap-2">
                                <Input
                                  placeholder={`Option ${index + 1}`}
                                  value={option.text}
                                  onChange={(e) => updatePollOption(option.id, e.target.value)}
                                  className="flex-1"
                                  maxLength={50}
                                  data-testid={`input-poll-option-${index}`}
                                />
                                {pollOptions.length > MIN_POLL_OPTIONS && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => removePollOption(option.id)}
                                    className="flex-shrink-0"
                                  >
                                    <X className="h-4 w-4" />
                                  </Button>
                                )}
                              </div>
                            ))}
                          </div>

                          {pollOptions.length < MAX_POLL_OPTIONS && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={addPollOption}
                              className="mt-2 text-primary"
                              data-testid="button-add-poll-option"
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              Add option
                            </Button>
                          )}

                          <div className="mt-4 flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Duration:</span>
                            <Select
                              value={String(pollDuration)}
                              onValueChange={(v) => setPollDuration(Number(v))}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="1">1 hour</SelectItem>
                                <SelectItem value="6">6 hours</SelectItem>
                                <SelectItem value="12">12 hours</SelectItem>
                                <SelectItem value="24">1 day</SelectItem>
                                <SelectItem value="72">3 days</SelectItem>
                                <SelectItem value="168">7 days</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              <div className="border-t px-4 py-3 sticky bottom-0 bg-background">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      className="hidden"
                      onChange={onMediaUpload}
                      data-testid="input-compose-media"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-full text-primary"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={mediaPreviews.length >= MAX_IMAGES || showPollCreator}
                      data-testid="button-add-image"
                    >
                      <ImageIcon className="h-5 w-5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-full text-primary"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={mediaPreviews.length >= MAX_IMAGES || showPollCreator}
                      data-testid="button-add-video"
                    >
                      <Video className="h-5 w-5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`rounded-full ${showPollCreator ? 'text-primary bg-primary/10' : 'text-primary'}`}
                      onClick={() => setShowPollCreator(!showPollCreator)}
                      disabled={mediaPreviews.length > 0}
                      data-testid="button-add-poll"
                    >
                      <BarChart3 className="h-5 w-5" />
                    </Button>
                    {newPostContent.trim() && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={onSaveDraft}
                        className="rounded-full text-muted-foreground ml-2"
                        data-testid="button-save-draft"
                      >
                        <FileText className="h-4 w-4 mr-1" />
                        Save draft
                      </Button>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className={`text-sm font-medium ${charCountColor}`}>
                      {charCount}/{MAX_CHAR_COUNT}
                    </div>
                    {charCount > 0 && (
                      <div className="relative h-5 w-5">
                        <svg className="h-5 w-5 -rotate-90" viewBox="0 0 20 20">
                          <circle
                            cx="10"
                            cy="10"
                            r="8"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="text-muted/30"
                          />
                          <circle
                            cx="10"
                            cy="10"
                            r="8"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeDasharray={`${Math.min((charCount / MAX_CHAR_COUNT) * 50.26, 50.26)} 50.26`}
                            className={isOverLimit ? "text-destructive" : charCount > MAX_CHAR_COUNT - 20 ? "text-amber-500" : "text-primary"}
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function ShareDialog({ open, onOpenChange, sharePost, onCopyLink }: ShareDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Share Post</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <Button
            variant="outline"
            className="w-full justify-start gap-3 h-12"
            onClick={onCopyLink}
          >
            <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center">
              <Link2 className="h-5 w-5" />
            </div>
            <div className="text-left">
              <div className="font-medium">Copy link</div>
              <div className="text-xs text-muted-foreground">Copy post link to clipboard</div>
            </div>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
