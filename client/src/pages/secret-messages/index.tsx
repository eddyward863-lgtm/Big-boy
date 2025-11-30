import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useSecretMessages, useMessageLinks } from "./hooks";
import {
  PageHeader,
  LinksList,
  MessagesList,
  CreateLinkDialog,
  DeleteConfirmDialog,
} from "./components";
import type { DeleteTarget } from "./types";

export default function SecretMessagesPage() {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  const {
    links,
    linksLoading,
    refetchLinks,
    createLink,
    isCreating,
    toggleLink,
    deleteLink,
    isDeleting: isLinkDeleting,
  } = useMessageLinks();

  const {
    messages,
    messagesLoading,
    refetchMessages,
    unreadCount,
    refetchUnreadCount,
    markRead,
    deleteMessage,
    isDeleting: isMessageDeleting,
  } = useSecretMessages();

  const handleManualRefresh = () => {
    refetchLinks();
    refetchMessages();
    refetchUnreadCount();
    toast({
      title: "Refreshed",
      description: "Messages updated",
    });
  };

  const handleCreateLink = (data: { prompt: string }) => {
    createLink(data);
    setShowCreateDialog(false);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'link') {
      deleteLink(deleteTarget.id);
    } else {
      deleteMessage(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-950/20 to-background pb-20 lg:pb-4">
      <div className="max-w-2xl mx-auto p-4">
        <PageHeader 
          onRefresh={handleManualRefresh}
          onCreateNew={() => setShowCreateDialog(true)}
        />

        <div className="space-y-6">
          <LinksList
            links={links}
            isLoading={linksLoading}
            onDelete={(id) => setDeleteTarget({ type: 'link', id })}
            onToggle={toggleLink}
            onCreateNew={() => setShowCreateDialog(true)}
          />

          <MessagesList
            messages={messages}
            isLoading={messagesLoading}
            unreadCount={unreadCount?.count || 0}
            onMarkRead={markRead}
            onDelete={(id) => setDeleteTarget({ type: 'message', id })}
          />
        </div>
      </div>

      <CreateLinkDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSubmit={handleCreateLink}
        isPending={isCreating}
      />

      <DeleteConfirmDialog
        target={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isPending={isLinkDeleting || isMessageDeleting}
      />
    </div>
  );
}
