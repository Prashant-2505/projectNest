import React, { useRef, useEffect, useState } from "react";
import { Send, MessageSquareDashed } from "lucide-react";
import { Spinner } from "@chakra-ui/react";
import axios from "axios";
import { useSocket } from "../../context/socket";
import { useAuth } from "../../context/Auth";

const formatMsgTime = (timestamp) => {
  if (!timestamp) return "";
  const d = new Date(timestamp);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const ChatSection = ({ mainUserId, otherUserId, chatId }) => {
  const socket = useSocket();
  const [userAuth] = useAuth();
  const chatEndRef = useRef(null);

  const [message, setMessage] = useState("");
  const [allMessage, setAllMessage] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const sendMessage = async (e) => {
    e.preventDefault();
    const content = message.trim();
    if (!content || !chatId || !mainUserId || !otherUserId || sending) return;

    setSending(true);
    try {
      const { data } = await axios.post("/api/chatRoom/sendMessage", {
        content,
        sender: mainUserId,
        receiver: otherUserId,
        chatId,
      });

      if (data.success && data.messages) {
        if (socket) {
          socket.emit("sendMessage", data.messages);
        }
        setAllMessage((prev) => {
          if (prev.some((m) => m._id && m._id === data.messages._id)) return prev;
          return [...prev, data.messages];
        });
        setMessage("");
      }
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (!chatId) {
      setLoading(false);
      return;
    }

    let active = true;
    const getMessages = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(
          `/api/chatRoom/allMessage?chatId=${chatId}`
        );
        if (active && data.success) {
          setAllMessage(Array.isArray(data.messages) ? data.messages : []);
        }
        if (socket && userAuth?.user?.id) {
          socket.emit("join room", userAuth.user.id);
        }
      } catch (error) {
        console.error("Error fetching messages:", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    getMessages();
    return () => {
      active = false;
    };
  }, [chatId, socket, userAuth?.user?.id]);

  useEffect(() => {
    if (!socket) return;

    const handleMessageReceived = (newMessage) => {
      if (!newMessage) return;
      const incomingChatId =
        typeof newMessage.chat === "object" ? newMessage.chat?._id : newMessage.chat;
      if (incomingChatId && chatId && String(incomingChatId) !== String(chatId)) {
        return;
      }

      setAllMessage((prev) => {
        if (newMessage._id && prev.some((m) => m._id === newMessage._id)) {
          return prev;
        }
        return [...prev, newMessage];
      });
    };

    socket.on("messageReceived", handleMessageReceived);
    return () => {
      socket.off("messageReceived", handleMessageReceived);
    };
  }, [socket, chatId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [allMessage]);

  return (
    <div className="flex flex-col h-full">
      {/* Message feed */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-3 bg-surface-canvas/60">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <Spinner size="md" color="blue.600" emptyColor="gray.200" />
          </div>
        ) : allMessage.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6">
            <div className="h-12 w-12 rounded-2xl bg-white border border-surface-border flex items-center justify-center text-ink-faint mb-3">
              <MessageSquareDashed className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-ink-primary">
              No messages yet
            </p>
            <p className="text-xs text-ink-muted mt-1 max-w-xs">
              Start the conversation below to discuss tasks, blockers, or ideas.
            </p>
          </div>
        ) : (
          allMessage.map((chat, idx) => {
            const senderId =
              typeof chat?.sender === "object" ? chat.sender?._id : chat?.sender;
            const isMine =
              senderId && mainUserId
                ? String(senderId) === String(mainUserId)
                : String(chat?.receiver) === String(otherUserId);

            return (
              <div
                key={chat._id || idx}
                className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[78%] sm:max-w-[65%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-xs ${
                    isMine
                      ? "bg-ink-primary text-white rounded-br-md"
                      : "bg-white text-ink-primary border border-surface-border rounded-bl-md"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{chat?.content}</p>
                </div>
                {chat?.createdAt && (
                  <span className="text-[10px] text-ink-faint mt-1 px-1">
                    {formatMsgTime(chat.createdAt)}
                  </span>
                )}
              </div>
            );
          })
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={sendMessage}
        className="p-3 sm:p-4 bg-white border-t border-surface-border flex items-center gap-2.5"
      >
        <input
          className="pn-input flex-1 py-2.5"
          type="text"
          placeholder="Write a message…"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button
          type="submit"
          disabled={!message.trim() || sending}
          className="pn-btn-brand px-4 py-2.5 shrink-0"
          aria-label="Send message"
        >
          {sending ? <Spinner size="xs" /> : <Send className="w-4 h-4" />}
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
};

export default ChatSection;
