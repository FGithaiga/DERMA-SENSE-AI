
import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Send,
  Sparkles,
  Plus,
  UserRound,
  MessageCircle,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import "../styles/Chat.css";

const SUGGESTED_QUESTIONS = [
  "How do I identify my skin type?",
  "What skincare routine should I follow?",
  "How can I manage oily skin?",
  "What ingredients are good for dry skin?",
];

function Chat() {
  const { token } = useAuth();

  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "assistant",
      content:
        "Hello! I'm Lumi, your DERMA-SENSE skincare assistant. ✨ I'm here to help you understand your skin, build a skincare routine and make informed skincare choices. What would you like help with today?",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [conversationId, setConversationId] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, loading]);

  const sendMessage = async (event) => {
    event?.preventDefault();

    const question = input.trim();

    if (!question || loading) return;

    if (!token) {
      setError("Please sign in again to chat with Lumi.");
      return;
    }

    const userMessage = {
      id: Date.now(),
      role: "user",
      content: question,
    };

    setMessages((previous) => [...previous, userMessage]);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await apiRequest(
        "/api/v1/chat/ask",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question,
            conversation_id: conversationId,
          }),
        },
        token
      );

      if (!response?.success || !response?.answer) {
        throw new Error("Lumi could not generate a response. Please try again.");
      }

      if (response.conversation_id) {
        setConversationId(response.conversation_id);
      }

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: response.answer,
        },
      ]);
    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const startNewConversation = () => {
    setMessages([
      {
        id: Date.now(),
        role: "assistant",
        content:
          "Hello again! ✨ What skincare question can I help you with today?",
      },
    ]);

    setConversationId(null);
    setInput("");
    setError("");
  };

  const handleSuggestion = (question) => {
    setInput(question);
    inputRef.current?.focus();
  };

  return (
    <div className="lumi-page">
      <div className="lumi-container">
        <header className="lumi-header">
          <div className="lumi-header-left">
            <div className="lumi-avatar">
              <Bot size={25} />
              <span className="lumi-online-indicator" />
            </div>

            <div>
              <h1>Lumi</h1>
              <p>
                Your personal skincare assistant
                <span className="lumi-status">
                  <span /> Ready to help
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            className="lumi-new-chat"
            onClick={startNewConversation}
            disabled={loading}
          >
            <Plus size={17} />
            <span>New chat</span>
          </button>
        </header>

        <main className="lumi-chat-area">
          {messages.length === 1 && (
            <section className="lumi-welcome">
              <div className="lumi-welcome-icon">
                <Sparkles size={27} />
              </div>

              <h2>Let's take care of your skin.</h2>

              <p>
                Ask me about your skin type, skincare ingredients,
                routines or products. I'm here to help you make
                informed skincare decisions.
              </p>

              <div className="lumi-suggestions">
                <h3>Try asking me</h3>

                <div className="lumi-suggestion-grid">
                  {SUGGESTED_QUESTIONS.map((question) => (
                    <button
                      type="button"
                      key={question}
                      onClick={() => handleSuggestion(question)}
                      disabled={loading}
                    >
                      <MessageCircle size={16} />
                      <span>{question}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          <section className="lumi-messages" aria-live="polite">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`lumi-message-row ${
                  message.role === "user" ? "user-message-row" : ""
                }`}
              >
                {message.role === "assistant" && (
                  <div className="lumi-message-avatar">
                    <Bot size={19} />
                  </div>
                )}

                <div
                  className={`lumi-message-bubble ${
                    message.role === "user"
                      ? "user-message-bubble"
                      : "assistant-message-bubble"
                  }`}
                >
                  {message.content}
                </div>

                {message.role === "user" && (
                  <div className="lumi-user-avatar">
                    <UserRound size={18} />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="lumi-message-row">
                <div className="lumi-message-avatar">
                  <Bot size={19} />
                </div>

                <div className="lumi-typing">
                  <span />
                  <span />
                  <span />
                  <small>Lumi is thinking...</small>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </section>

          {error && (
            <div className="lumi-error">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}
        </main>

        <footer className="lumi-input-area">
          <form onSubmit={sendMessage} className="lumi-input-form">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask Lumi anything about skincare..."
              disabled={loading}
              maxLength={2000}
              aria-label="Your skincare question"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
            >
              <Send size={19} />
            </button>
          </form>

          <p>
            Lumi provides educational skincare guidance, not a medical
            diagnosis. Consult a dermatologist for persistent or serious
            skin concerns.
          </p>
        </footer>
      </div>
    </div>
  );
}

export default Chat;
