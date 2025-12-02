import { useEffect, useRef, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { updateUserProfileSchema, type User, type Product, type Story } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Store, Heart, Image } from "lucide-react";
import { StoryViewer } from "../stories";

import type { 
  UpdateProfileData, 
  PostWithAuthor, 
  FollowStats, 
  ProfileUser, 
  StoryWithAuthor 
} from "./types";
import { isEKSUPlugAccount, getFullName, getUserInitials } from "./utils";

import { 
  ProfileHeader,
  ProfileActionButtons,
  EditProfileForm,
  BlockUserDialog,
  ReportUserDialog,
  RoleSwitcher,
  PinnedPostCard,
  UploadPreviewCard,
  PreviewModeBanner,
} from "./components";

import { PostsTab, ListingsTab, LikesTab, MediaTab } from "./tabs";

export default function Profile() {
  const { userId: urlUserId } = useParams<{ userId?: string }>();
  const [, setLocation] = useLocation();
  const { user: currentUser, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [coverPhoto, setCoverPhoto] = useState<string | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [showPreviewAfterSave, setShowPreviewAfterSave] = useState(false);
  const [isBlockDialogOpen, setIsBlockDialogOpen] = useState(false);
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDescription, setReportDescription] = useState("");
  const [activeTab, setActiveTab] = useState("posts");
  const [usernameInput, setUsernameInput] = useState("");
  const [selectedUserStories, setSelectedUserStories] = useState<StoryWithAuthor[] | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const isOwnProfile = !urlUserId || !!(currentUser && urlUserId === currentUser.id);

  const { data: profileUser, isLoading: profileLoading } = useQuery<User>({
    queryKey: ["/api/users", urlUserId],
    enabled: !!urlUserId && !isOwnProfile,
  });

  const displayUser = (isOwnProfile ? currentUser : profileUser) as ProfileUser | undefined;
  const displayUserId = isOwnProfile ? currentUser?.id : urlUserId;

  const { data: followStats } = useQuery<FollowStats>({
    queryKey: ["/api/users", displayUserId, "follow-stats"],
    enabled: !!displayUserId,
  });

  const { data: pinnedPosts, isLoading: pinnedLoading } = useQuery<PostWithAuthor[]>({
    queryKey: ["/api/users", displayUserId, "pinned-posts"],
    enabled: !!displayUserId,
  });

  const { data: userPosts, isLoading: postsLoading } = useQuery<PostWithAuthor[]>({
    queryKey: ["/api/social-posts", { authorId: displayUserId }],
    enabled: !!displayUserId,
  });

  const { data: userProducts, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", { sellerId: displayUserId }],
    enabled: !!displayUserId && (displayUser?.role === "seller" || displayUser?.role === "both" || displayUser?.role === "admin"),
  });

  const { data: userStories } = useQuery<StoryWithAuthor[]>({
    queryKey: ["/api/stories/user", displayUserId],
    enabled: !!displayUserId,
  });

  const hasActiveStories = userStories && userStories.length > 0;
  const hasUnviewedStories = userStories?.some(s => !s.hasViewed) || false;

  const handleAvatarClick = () => {
    if (hasActiveStories && userStories) {
      setSelectedUserStories(userStories);
    }
  };

  const form = useForm<UpdateProfileData>({
    resolver: zodResolver(updateUserProfileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      phoneNumber: "",
      location: "",
      bio: "",
      gender: null,
      instagramHandle: "",
      tiktokHandle: "",
    },
  });

  useEffect(() => {
    if (currentUser && isOwnProfile) {
      form.reset({
        firstName: currentUser.firstName || "",
        lastName: currentUser.lastName || "",
        phoneNumber: currentUser.phoneNumber || "",
        location: currentUser.location || "",
        bio: currentUser.bio || "",
        gender: (currentUser as any).gender || null,
        instagramHandle: (currentUser as any).instagramHandle || "",
        tiktokHandle: (currentUser as any).tiktokHandle || "",
      });
      setUsernameInput(currentUser.username || "");
    }
  }, [currentUser, form, isOwnProfile]);

  useEffect(() => {
    if (displayUser?.coverImageUrl) {
      setCoverPhoto(displayUser.coverImageUrl);
    }
  }, [displayUser?.coverImageUrl]);

  useEffect(() => {
    if (!authLoading && !currentUser && !urlUserId) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [authLoading, currentUser, urlUserId, toast]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    if (urlUserId && !isOwnProfile && profileUser) {
      fetch(`/api/users/${urlUserId}/profile-view`)
        .catch(() => {});
    }
  }, [urlUserId, isOwnProfile, profileUser]);

  const updateMutation = useMutation({
    mutationFn: async (data: UpdateProfileData) => {
      return await apiRequest("PUT", `/api/users/${currentUser?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setIsEditDialogOpen(false);
      setShowPreviewAfterSave(true);
      setIsPreviewMode(true);
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated. Preview how it looks to others!",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  const updateUsernameMutation = useMutation({
    mutationFn: async (username: string) => {
      return await apiRequest("PATCH", `/api/users/me/username`, { username });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Username Updated",
        description: "Your username has been updated successfully.",
      });
    },
    onError: (error: Error) => {
      const message = error.message.includes("taken") ? "Username is already taken" : "Failed to update username";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    },
  });

  const roleMutation = useMutation({
    mutationFn: async (role: "buyer" | "seller") => {
      return await apiRequest("PUT", `/api/users/${currentUser?.id}/role`, { role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Success",
        description: "Role updated successfully",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      const isRoleLimitError = error.message.includes("maximum number of role changes");
      toast({
        title: isRoleLimitError ? "Role Change Limit Reached" : "Error",
        description: error.message || "Failed to update role",
        variant: "destructive",
      });
    },
  });

  const uploadImageMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to upload image");
      }

      const { url } = await response.json();

      const updateResponse = await apiRequest("PUT", `/api/users/${currentUser?.id}/profile-image`, {
        profileImageUrl: url,
      });

      return updateResponse;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setSelectedFile(null);
      setPreviewUrl(null);
      toast({
        title: "Success",
        description: "Profile picture updated successfully",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to upload profile picture",
        variant: "destructive",
      });
    },
  });

  const uploadCoverMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to upload image");
      }

      const { url } = await response.json();

      const updateResponse = await apiRequest("PUT", `/api/users/${currentUser?.id}/cover-image`, {
        coverImageUrl: url,
      });

      return updateResponse;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Success",
        description: "Cover photo updated successfully",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to upload cover photo",
        variant: "destructive",
      });
    },
  });

  const followMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/users/${urlUserId}/follow`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", urlUserId, "follow-stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", urlUserId, "followers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", currentUser?.id, "following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/feed"] });
      toast({
        title: "Followed",
        description: "You are now following this user",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to follow user",
        variant: "destructive",
      });
    },
  });

  const unfollowMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/users/${urlUserId}/follow`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", urlUserId, "follow-stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", urlUserId, "followers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", currentUser?.id, "following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/feed"] });
      toast({
        title: "Unfollowed",
        description: "You have unfollowed this user",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to unfollow user",
        variant: "destructive",
      });
    },
  });

  const blockMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/users/${urlUserId}/block`, {});
    },
    onSuccess: () => {
      setIsBlockDialogOpen(false);
      toast({
        title: "User Blocked",
        description: "You will no longer see content from this user",
      });
      setLocation("/");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to block user",
        variant: "destructive",
      });
    },
  });

  const reportMutation = useMutation({
    mutationFn: async (data: { reason: string; description: string }) => {
      return await apiRequest("POST", `/api/users/${urlUserId}/report`, data);
    },
    onSuccess: () => {
      setIsReportDialogOpen(false);
      setReportReason("");
      setReportDescription("");
      toast({
        title: "Report Submitted",
        description: "Thank you for helping keep our community safe",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit report",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Image must be less than 5MB",
        variant: "destructive",
      });
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleCoverSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Cover photo must be less than 10MB",
        variant: "destructive",
      });
      return;
    }

    setCoverPhoto(URL.createObjectURL(file));
    uploadCoverMutation.mutate(file);
  };

  const handleCancelUpload = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadImageMutation.mutate(selectedFile);
    }
  };

  const handleRoleChange = (role: "buyer" | "seller") => {
    if (currentUser?.role !== role) {
      roleMutation.mutate(role);
    }
  };

  const copyUserId = () => {
    if (displayUser?.id) {
      navigator.clipboard.writeText(displayUser.id.slice(0, 8).toUpperCase());
      setCopiedId(true);
      toast({
        title: "Copied",
        description: "User ID copied to clipboard",
      });
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const handleFollow = () => {
    if (followStats?.isFollowing) {
      unfollowMutation.mutate();
    } else {
      followMutation.mutate();
    }
  };

  const handleUpdateUsername = () => {
    if (usernameInput.length >= 3 && usernameInput.length <= 20) {
      updateUsernameMutation.mutate(usernameInput);
    } else {
      toast({
        title: "Invalid Username",
        description: "Username must be between 3 and 20 characters",
        variant: "destructive",
      });
    }
  };

  const isLoading = authLoading || (!isOwnProfile && profileLoading);

  if (isLoading || !displayUser) {
    return (
      <div className="min-h-screen">
        <div className="relative" style={{ aspectRatio: '16/5' }}>
          <Skeleton className="absolute inset-0" />
        </div>
        <div className="container mx-auto px-4 -mt-16 max-w-4xl">
          <div className="space-y-6">
            <div className="flex items-end gap-4">
              <Skeleton className="h-32 w-32 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    );
  }

  const isOfficialEKSUPlug = isEKSUPlugAccount(displayUser);
  const isCurrentUserAdmin = currentUser?.role === "admin" || currentUser?.id?.slice(0, 8).toLowerCase() === "e461e9f4";
  const initials = getUserInitials(displayUser);
  const fullName = getFullName(displayUser, isOfficialEKSUPlug);
  const isSeller = displayUser.role === "seller" || displayUser.role === "both" || displayUser.role === "admin";
  const shouldHideFollowStats = isOfficialEKSUPlug && !isCurrentUserAdmin;
  const canEdit = isOwnProfile && !isPreviewMode;

  return (
    <div className="min-h-screen pb-24">
      <ProfileHeader
        user={displayUser}
        coverPhoto={coverPhoto}
        previewUrl={previewUrl}
        canEdit={canEdit}
        isOwnProfile={isOwnProfile}
        isPreviewMode={isPreviewMode}
        hasActiveStories={hasActiveStories || false}
        hasUnviewedStories={hasUnviewedStories}
        followStats={followStats}
        shouldHideFollowStats={shouldHideFollowStats}
        onCoverSelect={handleCoverSelect}
        onAvatarClick={handleAvatarClick}
        onFileSelect={handleFileSelect}
        onViewCover={() => setLightboxImage(coverPhoto)}
        onViewAvatar={() => setLightboxImage(displayUser.profileImageUrl!)}
        onAddUsername={() => {
          setIsEditDialogOpen(true);
        }}
      >
        <ProfileActionButtons
          isOwnProfile={isOwnProfile}
          currentUser={currentUser}
          urlUserId={urlUserId}
          profileUser={profileUser}
          followStats={followStats}
          isFollowLoading={followMutation.isPending || unfollowMutation.isPending}
          copiedId={copiedId}
          onEditProfile={() => setIsEditDialogOpen(true)}
          onToggleFollow={handleFollow}
          onCopyUserId={copyUserId}
          onBlock={() => setIsBlockDialogOpen(true)}
          onReport={() => setIsReportDialogOpen(true)}
        />
      </ProfileHeader>

      <div className="container mx-auto px-4 max-w-4xl">
        {lightboxImage && (
          <Dialog open={!!lightboxImage} onOpenChange={() => setLightboxImage(null)}>
            <DialogContent className="max-w-3xl p-0 bg-black/90 border-0">
              <img src={lightboxImage} alt="Preview" className="w-full h-auto" />
            </DialogContent>
          </Dialog>
        )}

        <AnimatePresence>
          {showPreviewAfterSave && isOwnProfile && (
            <PreviewModeBanner
              onClose={() => {
                setIsPreviewMode(false);
                setShowPreviewAfterSave(false);
              }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {selectedFile && canEdit && (
            <UploadPreviewCard
              selectedFile={selectedFile}
              previewUrl={previewUrl}
              initials={initials}
              isUploading={uploadImageMutation.isPending}
              onCancel={handleCancelUpload}
              onUpload={handleUpload}
            />
          )}
        </AnimatePresence>

        {pinnedPosts && pinnedPosts.length > 0 && (
          <motion.div
            className="mt-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {pinnedPosts.map(post => (
              <PinnedPostCard key={post.id} post={post} />
            ))}
          </motion.div>
        )}

        <motion.div
          className="mt-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="w-full justify-start rounded-none border-b bg-transparent p-0 h-auto">
              <TabsTrigger 
                value="posts" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
                data-testid="tab-posts"
              >
                <FileText className="h-4 w-4 mr-2" />
                Posts
              </TabsTrigger>
              {isSeller && (
                <TabsTrigger 
                  value="selling" 
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
                  data-testid="tab-selling"
                >
                  <Store className="h-4 w-4 mr-2" />
                  Selling
                </TabsTrigger>
              )}
              {isOwnProfile && (
                <TabsTrigger 
                  value="likes" 
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
                  data-testid="tab-likes"
                >
                  <Heart className="h-4 w-4 mr-2" />
                  Likes
                </TabsTrigger>
              )}
              <TabsTrigger 
                value="media" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
                data-testid="tab-media"
              >
                <Image className="h-4 w-4 mr-2" />
                Media
              </TabsTrigger>
            </TabsList>

            <TabsContent value="posts" className="mt-4">
              <PostsTab 
                posts={userPosts} 
                isLoading={postsLoading} 
                isOwnProfile={isOwnProfile} 
              />
            </TabsContent>

            {isSeller && (
              <TabsContent value="selling" className="mt-4">
                <ListingsTab 
                  products={userProducts} 
                  isLoading={productsLoading} 
                  isOwnProfile={isOwnProfile} 
                />
              </TabsContent>
            )}

            {isOwnProfile && (
              <TabsContent value="likes" className="mt-4">
                <LikesTab />
              </TabsContent>
            )}

            <TabsContent value="media" className="mt-4">
              <MediaTab posts={userPosts} isLoading={postsLoading} />
            </TabsContent>
          </Tabs>
        </motion.div>

        {isOwnProfile && !isPreviewMode && (
          <RoleSwitcher
            currentUser={currentUser}
            isPending={roleMutation.isPending}
            onRoleChange={handleRoleChange}
          />
        )}
      </div>

      <EditProfileForm
        isOpen={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        defaultValues={{
          firstName: currentUser?.firstName || "",
          lastName: currentUser?.lastName || "",
          phoneNumber: currentUser?.phoneNumber || "",
          location: currentUser?.location || "",
          bio: currentUser?.bio || "",
          gender: (currentUser as any)?.gender || null,
          instagramHandle: (currentUser as any)?.instagramHandle || "",
          tiktokHandle: (currentUser as any)?.tiktokHandle || "",
        }}
        usernameInput={usernameInput}
        setUsernameInput={setUsernameInput}
        currentUsername={currentUser?.username ?? undefined}
        isUpdatingUsername={updateUsernameMutation.isPending}
        isUpdatingProfile={updateMutation.isPending}
        onUpdateUsername={handleUpdateUsername}
        onSubmit={(data) => updateMutation.mutate(data)}
        usernameCooldown={(() => {
          const USERNAME_COOLDOWN_DAYS = 30;
          const lastChangeAt = (currentUser as any)?.lastUsernameChangeAt;
          if (!lastChangeAt) {
            return { isInCooldown: false, daysRemaining: 0, lastChangeDate: null };
          }
          const lastChangeDate = new Date(lastChangeAt);
          const daysSinceLastChange = Math.floor(
            (Date.now() - lastChangeDate.getTime()) / (1000 * 60 * 60 * 24)
          );
          const isInCooldown = daysSinceLastChange < USERNAME_COOLDOWN_DAYS;
          const daysRemaining = Math.max(0, USERNAME_COOLDOWN_DAYS - daysSinceLastChange);
          return { isInCooldown, daysRemaining, lastChangeDate };
        })()}
      />

      <BlockUserDialog
        isOpen={isBlockDialogOpen}
        onOpenChange={setIsBlockDialogOpen}
        fullName={fullName}
        isPending={blockMutation.isPending}
        onConfirm={() => blockMutation.mutate()}
      />

      <ReportUserDialog
        isOpen={isReportDialogOpen}
        onOpenChange={setIsReportDialogOpen}
        reportReason={reportReason}
        setReportReason={setReportReason}
        reportDescription={reportDescription}
        setReportDescription={setReportDescription}
        isPending={reportMutation.isPending}
        onSubmit={() => reportMutation.mutate({ reason: reportReason, description: reportDescription })}
      />

      {selectedUserStories && currentUser && (
        <StoryViewer
          stories={selectedUserStories}
          onClose={() => setSelectedUserStories(null)}
          currentUserId={currentUser.id}
        />
      )}
    </div>
  );
}
