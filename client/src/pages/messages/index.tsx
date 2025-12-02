import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSearch, useParams, useLocation } from "wouter";
import { Lightbox, useLightbox } from "@/components/ui/lightbox";
import { SafetyShieldModal, hasSafetyBeenAcknowledged } from "@/components/modals/SafetyShieldModal";
import { useMobileKeyboard } from "@/hooks/useMobileKeyboard";

import { useConversations, useMessages, useWebSocket } from "./hooks";
import { 
  ConversationList, 
  ChatHeader, 
  ChatWindow, 
  MessageInput,
  NoConversationSelectedState 
} from "./components";

export default function Messages() {
  const { user: currentUser } = useAuth();
  const { userId: urlUserId } = useParams<{ userId?: string }>();
  const search = useSearch();
  const [, navigate] = useLocation();
  const searchParams = new URLSearchParams(search);
  const queryUserId = searchParams.get("user");
  const preselectedUserId = urlUserId || queryUserId;
  const isMobile = useIsMobile();
  const { isKeyboardOpen } = useMobileKeyboard();
  
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [showSafetyModal, setShowSafetyModal] = useState(false);
  const [messageContent, setMessageContent] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [showConversationSettings, setShowConversationSettings] = useState(false);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { isOpen: lightboxOpen, currentImage, openLightbox, closeLightbox } = useLightbox();

  const {
    threads,
    threadsLoading,
    archivedConversations,
    searchQuery,
    setSearchQuery,
    showArchivedSection,
    setShowArchivedSection,
    pinnedChats,
    filteredThreads,
    handlePinChat,
    handleArchive,
    handleUnarchive,
  } = useConversations();

  const { 
    wsStatus, 
    wsRef, 
    onlineUserIds, 
    setOnlineUserIds,
    sendTypingIndicator 
  } = useWebSocket({
    selectedUser,
    onTyping: setIsTyping,
  });

  const {
    messagesLoading,
    disappearingSettings,
    messageReactionsMap,
    isUploading,
    setIsUploading,
    contentRef,
    hasMoreMessages,
    isLoadingMore,
    groupedMessages,
    sendMutation,
    handleLoadMoreMessages,
    handleAddReaction,
    handleRemoveReaction,
    handleDeleteMessage,
    handleCopyMessage,
    handleDisappearingUpdate,
  } = useMessages({
    selectedUser,
    wsStatus,
    wsRef,
    filePreview,
    isMobile,
    textareaRef,
  });

  const { data: onlineStatusData } = useQuery<{ onlineUserIds: string[] }>({
    queryKey: ["/api/users/online-status"],
    refetchInterval: 30000,
    staleTime: 15000,
  });

  useEffect(() => {
    if (onlineStatusData?.onlineUserIds) {
      setOnlineUserIds(new Set(onlineStatusData.onlineUserIds));
    }
  }, [onlineStatusData, setOnlineUserIds]);

  useEffect(() => {
    if (preselectedUserId) {
      if (hasSafetyBeenAcknowledged(preselectedUserId)) {
        setSelectedUser(preselectedUserId);
        setShowMobileChat(true);
      } else {
        setPendingUserId(preselectedUserId);
        setShowSafetyModal(true);
      }
    }
  }, [preselectedUserId]);

  const handleSelectThread = useCallback((userId: string) => {
    if (hasSafetyBeenAcknowledged(userId)) {
      setSelectedUser(userId);
      if (isMobile) {
        setShowMobileChat(true);
      }
    } else {
      setPendingUserId(userId);
      setShowSafetyModal(true);
    }
  }, [isMobile]);

  const handleSafetyAcknowledge = useCallback(() => {
    if (pendingUserId) {
      setSelectedUser(pendingUserId);
      if (isMobile) {
        setShowMobileChat(true);
      }
      setPendingUserId(null);
    }
  }, [pendingUserId, isMobile]);

  const handleBackToList = useCallback(() => {
    setShowMobileChat(false);
    if (preselectedUserId) {
      navigate("/messages", { replace: true });
    }
  }, [preselectedUserId, navigate]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const handleRemoveFile = useCallback(() => {
    setSelectedFile(null);
    setFilePreview(null);
    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }, []);

  const handleSend = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const trimmedContent = messageContent.trim();
    
    if (!trimmedContent && !selectedFile) return;
    
    sendMutation.mutate({ content: trimmedContent, file: selectedFile });
    setMessageContent("");
    setSelectedFile(null);
    setFilePreview(null);
  }, [messageContent, selectedFile, sendMutation]);

  const handleEmojiSelect = useCallback((emoji: string) => {
    setMessageContent((prev) => prev + emoji);
    contentRef.current = contentRef.current + emoji;
    
    if (textareaRef.current) {
      textareaRef.current.focus();
      if (isMobile) {
        requestAnimationFrame(() => {
          textareaRef.current?.focus();
        });
      }
    }
  }, [isMobile, contentRef]);

  const selectedThread = threads?.find((t) => t.user.id === selectedUser);

  const ThreadListContent = (
    <ConversationList
      threads={threads}
      threadsLoading={threadsLoading}
      filteredThreads={filteredThreads}
      archivedConversations={archivedConversations}
      selectedUser={selectedUser}
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      showArchivedSection={showArchivedSection}
      setShowArchivedSection={setShowArchivedSection}
      pinnedChats={pinnedChats}
      onlineUserIds={onlineUserIds}
      onSelectThread={handleSelectThread}
      onArchive={handleArchive}
      onUnarchive={handleUnarchive}
      onPin={handlePinChat}
    />
  );

  const ChatContent = (
    <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
      {selectedUser ? (
        <>
          <ChatHeader
            selectedUser={selectedUser}
            selectedThread={selectedThread}
            disappearingSettings={disappearingSettings}
            wsStatus={wsStatus}
            onlineUserIds={onlineUserIds}
            isMobile={isMobile}
            showConversationSettings={showConversationSettings}
            setShowConversationSettings={setShowConversationSettings}
            onBackToList={handleBackToList}
            onDisappearingUpdate={handleDisappearingUpdate}
          />

          <ChatWindow
            messagesLoading={messagesLoading}
            groupedMessages={groupedMessages}
            hasMoreMessages={hasMoreMessages}
            isLoadingMore={isLoadingMore}
            isTyping={isTyping}
            currentUserId={currentUser?.id}
            messageReactionsMap={messageReactionsMap}
            selectedUserName={selectedThread?.user.firstName || selectedThread?.user.email}
            onLoadMoreMessages={handleLoadMoreMessages}
            onAddReaction={handleAddReaction}
            onRemoveReaction={handleRemoveReaction}
            onCopyMessage={handleCopyMessage}
            onDeleteMessage={handleDeleteMessage}
            onImageClick={openLightbox}
          />

          <MessageInput
            messageContent={messageContent}
            setMessageContent={setMessageContent}
            selectedFile={selectedFile}
            filePreview={filePreview}
            isUploading={isUploading}
            isSending={sendMutation.isPending}
            isMobile={isMobile}
            contentRef={contentRef}
            onSend={handleSend}
            onFileSelect={handleFileSelect}
            onRemoveFile={handleRemoveFile}
            onEmojiSelect={handleEmojiSelect}
            onTyping={sendTypingIndicator}
          />
        </>
      ) : (
        <NoConversationSelectedState />
      )}
    </div>
  );

  if (isMobile) {
    return (
      <>
        <div 
          className="flex flex-col"
          style={{
            height: '100dvh',
            paddingTop: '4rem',
            paddingBottom: isKeyboardOpen 
              ? 'env(safe-area-inset-bottom, 0px)' 
              : 'calc(5rem + env(safe-area-inset-bottom, 0px))'
          }}
        >
          {showMobileChat ? ChatContent : ThreadListContent}
        </div>
        
        {pendingUserId && (
          <SafetyShieldModal
            sellerId={pendingUserId}
            open={showSafetyModal}
            onOpenChange={setShowSafetyModal}
            onAcknowledge={handleSafetyAcknowledge}
          />
        )}
        
        <Lightbox
          src={currentImage}
          isOpen={lightboxOpen}
          onClose={closeLightbox}
          alt="Message image"
        />
      </>
    );
  }

  return (
    <>
      <div 
        className="flex"
        style={{ height: 'calc(100dvh - 4rem)' }}
      >
        <div className="w-80 border-r flex flex-col">
          {ThreadListContent}
        </div>

        {ChatContent}
      </div>
      
      {pendingUserId && (
        <SafetyShieldModal
          sellerId={pendingUserId}
          open={showSafetyModal}
          onOpenChange={setShowSafetyModal}
          onAcknowledge={handleSafetyAcknowledge}
        />
      )}
      
      <Lightbox
        src={currentImage}
        isOpen={lightboxOpen}
        onClose={closeLightbox}
        alt="Message image"
      />
    </>
  );
}
