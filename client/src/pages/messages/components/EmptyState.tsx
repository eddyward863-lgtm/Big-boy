import { MessageCircle, Users } from "lucide-react";

export function EmptyConversationsState() {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center" data-testid="state-no-conversations">
      <div className="w-24 h-24 mb-6 rounded-full bg-muted flex items-center justify-center">
        <Users className="w-12 h-12 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">No conversations yet</h3>
      <p className="text-muted-foreground text-sm max-w-xs">
        Start chatting with sellers or buyers to see your conversations here
      </p>
    </div>
  );
}

export function EmptyMessagesState({ userName }: { userName?: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center" data-testid="state-no-messages">
      <div className="w-20 h-20 mb-6 rounded-full bg-muted flex items-center justify-center">
        <MessageCircle className="w-10 h-10 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">Start the conversation</h3>
      <p className="text-muted-foreground text-sm max-w-xs">
        Send a message to {userName || "this user"} to begin chatting
      </p>
    </div>
  );
}

export function NoConversationSelectedState() {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center" data-testid="state-no-selection">
      <div className="w-24 h-24 mb-6 rounded-full bg-muted flex items-center justify-center">
        <MessageCircle className="w-12 h-12 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">Select a conversation</h3>
      <p className="text-muted-foreground text-sm max-w-xs">
        Choose a conversation from the list to start messaging
      </p>
    </div>
  );
}
