import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import api, { getApiErrorMessage } from "../api/axios.js";

const starterPrompts = [
  "Explain a difficult concept in simple terms",
  "Help me make a study plan for this week",
  "Quiz me on a topic I'm learning",
  "Give me a hint for a homework problem",
];

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState(null);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const url = conversationId ? `/chat/${conversationId}` : "/chat";
      const { data } = await api.post(url, { message: userMessage.content });
      setConversationId(data.conversationId);
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page chat-page">
      <div className="chat-heading">
        <div>
          <h1>AI Study Chat</h1>
          <p className="page-subtitle">Ask anything — concepts, homework help, exam prep.</p>
        </div>
        <span className={`chat-status${loading ? " busy" : ""}`}>
          <span aria-hidden="true" />
          {loading ? "Thinking" : "Ready to help"}
        </span>
      </div>

      <div className="chat-window" role="log" aria-live="polite" aria-busy={loading}>
        {messages.length === 0 && (
          <div className="chat-empty-state">
            <span className="chat-empty-icon" aria-hidden="true">✦</span>
            <h2>What are you studying today?</h2>
            <p>Pick a prompt to get started, or ask your own question below.</p>
            <div className="chat-prompt-grid">
              {starterPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="chat-prompt"
                  onClick={() => {
                    setInput(prompt);
                    inputRef.current?.focus();
                  }}
                >
                  <span>{prompt}</span>
                  <span aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`chat-bubble ${m.role}`}>
            <span className="chat-author">{m.role === "user" ? "You" : "Pragya AI"}</span>
            <ReactMarkdown>{m.content}</ReactMarkdown>
          </div>
        ))}
        {loading && (
          <div className="chat-bubble assistant typing">
            <span className="chat-author">Pragya AI</span>
            <span className="typing-indicator" aria-label="Thinking">
              <span />
              <span />
              <span />
            </span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form className="chat-input-row" onSubmit={handleSend} aria-label="Send a message">
        <input
          ref={inputRef}
          type="text"
          placeholder="Ask me anything about your studies..."
          aria-label="Your message"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="btn-primary" type="submit" disabled={loading || !input.trim()}>
          {loading ? "Thinking..." : <>Send <span aria-hidden="true">↑</span></>}
        </button>
      </form>
    </div>
  );
};

export default Chat;
