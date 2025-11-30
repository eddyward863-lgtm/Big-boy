import { Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import jwt from "jsonwebtoken";
import { storage } from "./storage";
import {
  addWsConnection,
  removeWsConnection,
  broadcastToUser,
  isUserOnline,
  broadcastUserStatusChange,
  createAndBroadcastNotification,
  addGameRoomConnection,
  removeGameRoomConnection,
  broadcastToGameRoom,
  getGameRoomConnections,
} from "./routes/common";

export function setupWebSocket(httpServer: Server): WebSocketServer {
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", (ws: WebSocket, req) => {
    let userId: string | null = null;

    ws.on("message", async (message: string) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === "auth" && data.token) {
          try {
            const decoded = jwt.verify(data.token, process.env.SESSION_SECRET!) as { userId: string; purpose: string };
            
            if (decoded.purpose !== "websocket") {
              ws.send(JSON.stringify({ 
                type: "auth_error", 
                message: "Invalid token purpose" 
              }));
              ws.close();
              return;
            }
            
            const user = await storage.getUser(decoded.userId);
            if (!user || user.isBanned || !user.isActive) {
              ws.send(JSON.stringify({ 
                type: "auth_error", 
                message: "User account inactive or banned" 
              }));
              ws.close();
              return;
            }
            
            userId = decoded.userId;
            const wasOffline = !isUserOnline(userId);
            addWsConnection(userId, ws);
            console.log(`WebSocket authenticated for user: ${userId} (connection added)`);
            ws.send(JSON.stringify({ type: "auth_success", userId }));
            
            if (wasOffline) {
              broadcastUserStatusChange(userId, true);
              console.log(`User ${userId} is now online - status broadcast sent`);
            }
          } catch (error) {
            console.error("WebSocket auth error:", error);
            ws.send(JSON.stringify({ 
              type: "auth_error", 
              message: error instanceof jwt.JsonWebTokenError ? "Invalid or expired token" : "Authentication failed"
            }));
            ws.close();
          }
          return;
        }
        
        if (data.type === "message" && userId) {
          const savedMessage = await storage.createMessage({
            senderId: userId,
            receiverId: data.receiverId,
            content: data.content,
            productId: data.productId,
          });
          
          broadcastToUser(data.receiverId, {
            type: "new_message",
            message: savedMessage,
          });
          
          if (data.receiverId && data.receiverId !== userId) {
            const sender = await storage.getUser(userId);
            if (sender) {
              const senderName = sender.firstName && sender.lastName 
                ? `${sender.firstName} ${sender.lastName}` 
                : sender.email;
              
              const messagePreview = data.content.length > 50 
                ? data.content.substring(0, 50) + "..." 
                : data.content;
              
              await createAndBroadcastNotification({
                userId: data.receiverId,
                type: "message",
                title: "New Message",
                message: `${senderName}: ${messagePreview}`,
                link: `/messages/${userId}`,
                relatedUserId: userId,
                relatedProductId: data.productId || undefined,
              });
            }
          }
          
          ws.send(JSON.stringify({
            type: "message_sent",
            message: savedMessage,
          }));
        }

        if (data.type === "game_room_join" && userId) {
          const { roomCode } = data;
          if (!roomCode) {
            ws.send(JSON.stringify({ type: "game_room_error", message: "Room code required" }));
            return;
          }

          const room = await storage.getGameRoomByCode(roomCode);
          if (!room) {
            ws.send(JSON.stringify({ type: "game_room_error", message: "Room not found" }));
            return;
          }

          addGameRoomConnection(roomCode, userId, ws);
          
          broadcastToGameRoom(roomCode, {
            type: "player_joined",
            playerId: userId,
            roomCode,
            players: room.players,
          }, userId);

          ws.send(JSON.stringify({
            type: "game_room_joined",
            room,
          }));
        }

        if (data.type === "game_room_leave" && userId) {
          const { roomCode } = data;
          if (roomCode) {
            removeGameRoomConnection(roomCode, userId);
            
            broadcastToGameRoom(roomCode, {
              type: "player_left",
              playerId: userId,
              roomCode,
            });
          }
        }

        if (data.type === "player_ready" && userId) {
          const { roomCode } = data;
          const room = await storage.getGameRoomByCode(roomCode);
          if (room) {
            const player = await storage.togglePlayerReady(room.id, userId);
            const updatedRoom = await storage.getGameRoomByCode(roomCode);
            
            const roomConnections = getGameRoomConnections(roomCode);
            if (roomConnections) {
              const message = JSON.stringify({
                type: "player_ready_changed",
                playerId: userId,
                isReady: player.isReady,
                room: updatedRoom,
              });
              roomConnections.forEach((conn) => {
                if (conn.readyState === WebSocket.OPEN) {
                  conn.send(message);
                }
              });
            }
          }
        }

        if (data.type === "game_chat" && userId) {
          const { roomCode, content } = data;
          const room = await storage.getGameRoomByCode(roomCode);
          if (room && content) {
            const message = await storage.createGameChatMessage(room.id, userId, content);
            const sender = await storage.getUser(userId);
            
            const roomConnections = getGameRoomConnections(roomCode);
            if (roomConnections) {
              const broadcastMsg = JSON.stringify({
                type: "game_chat_message",
                message: { ...message, sender },
              });
              roomConnections.forEach((conn) => {
                if (conn.readyState === WebSocket.OPEN) {
                  conn.send(broadcastMsg);
                }
              });
            }
          }
        }

        if (data.type === "game_action" && userId) {
          const { roomCode, action, payload } = data;
          const room = await storage.getGameRoomByCode(roomCode);
          if (room && room.status === "playing") {
            const currentState = room.gameState || {};
            const newState = { ...currentState, lastAction: { action, payload, playerId: userId, timestamp: new Date() } };
            await storage.updateGameState(room.id, newState);

            const roomConnections = getGameRoomConnections(roomCode);
            if (roomConnections) {
              const message = JSON.stringify({
                type: "game_action_broadcast",
                playerId: userId,
                action,
                payload,
                gameState: newState,
              });
              roomConnections.forEach((conn) => {
                if (conn.readyState === WebSocket.OPEN) {
                  conn.send(message);
                }
              });
            }
          }
        }

        if (data.type === "game_state_update" && userId) {
          const { roomCode, gameState } = data;
          const room = await storage.getGameRoomByCode(roomCode);
          if (room && room.hostId === userId) {
            await storage.updateGameState(room.id, gameState);

            const roomConnections = getGameRoomConnections(roomCode);
            if (roomConnections) {
              const message = JSON.stringify({
                type: "game_state_sync",
                gameState,
              });
              roomConnections.forEach((conn) => {
                if (conn.readyState === WebSocket.OPEN) {
                  conn.send(message);
                }
              });
            }
          }
        }

        if (data.type === "game_start" && userId) {
          const { roomCode } = data;
          const room = await storage.getGameRoomByCode(roomCode);
          if (room && room.hostId === userId) {
            try {
              const updatedRoom = await storage.startGameRoom(room.id);
              
              const roomConnections = getGameRoomConnections(roomCode);
              if (roomConnections) {
                const message = JSON.stringify({
                  type: "game_started",
                  room: updatedRoom,
                });
                roomConnections.forEach((conn) => {
                  if (conn.readyState === WebSocket.OPEN) {
                    conn.send(message);
                  }
                });
              }
            } catch (error: any) {
              ws.send(JSON.stringify({
                type: "game_room_error",
                message: error.message || "Failed to start game",
              }));
            }
          }
        }

        if (data.type === "game_end" && userId) {
          const { roomCode, winnerId, results } = data;
          const room = await storage.getGameRoomByCode(roomCode);
          if (room && room.hostId === userId) {
            const updatedRoom = await storage.endGameRoom(room.id, winnerId, results);
            
            const roomConnections = getGameRoomConnections(roomCode);
            if (roomConnections) {
              const message = JSON.stringify({
                type: "game_ended",
                room: updatedRoom,
                winnerId,
                results,
              });
              roomConnections.forEach((conn) => {
                if (conn.readyState === WebSocket.OPEN) {
                  conn.send(message);
                }
              });
            }
          }
        }
      } catch (error) {
        console.error("WebSocket error:", error);
        ws.send(JSON.stringify({ type: "error", message: "Failed to process message" }));
      }
    });

    ws.on("close", () => {
      if (userId) {
        removeWsConnection(userId, ws);
        console.log(`WebSocket disconnected for user: ${userId} (connection removed)`);
        
        if (!isUserOnline(userId)) {
          broadcastUserStatusChange(userId, false);
          console.log(`User ${userId} is now offline - status broadcast sent`);
        }
      }
    });
    
    ws.on("error", (error) => {
      console.error(`WebSocket error for user ${userId}:`, error);
      if (userId) {
        removeWsConnection(userId, ws);
        
        if (!isUserOnline(userId)) {
          broadcastUserStatusChange(userId, false);
          console.log(`User ${userId} is now offline (due to error) - status broadcast sent`);
        }
      }
    });
  });

  return wss;
}
