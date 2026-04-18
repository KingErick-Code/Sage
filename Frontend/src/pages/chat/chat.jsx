import ReactMarkdown from "react-markdown";
import { useSearchParams } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

import "./style.scss";

import { socket } from "../../components/lib/socket";

export default function Chat() {
  const displayRef = useRef(null);
  const textAreaRef = useRef(null);
  const [input, setInput] = useState("");
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUserScrollingUp, setIsUserScrollingUp] = useState(false);

  const model = searchParams.get("model");

  const handleSubmit = () => {
    if (!input.trim() || isLoading) return;

    const userMessage = { text: input, sender: "user" };

    setInput("");
    setIsLoading(true);

    setMessages((prev) => {
      const updated = [
        ...prev,
        userMessage,
        { text: "", sender: "sage", streaming: true }
      ];

      const builtMessages = [
        ...prev.map(m => ({
          role: m.sender === "user" ? "user" : "assistant",
          content: m.text
        })),
        { role: "user", content: input }
      ];

      socket.emit("ai:chat", { model, messages: builtMessages });

      return updated;
    });
  };

  useEffect(() => {
    const el = displayRef.current;
    if (!el) return;

    const threshold = 50;

    const handleScroll = () => {
      const atBottom =
        el.scrollTop + el.clientHeight >= el.scrollHeight - threshold;

      setIsUserScrollingUp(!atBottom);
    };

    el.addEventListener("scroll", handleScroll);
    return () => el.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const el = displayRef.current;

    if (!el) 
      return;

    if (!isUserScrollingUp) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isUserScrollingUp]);

  useEffect(() => {
    const el = textAreaRef.current;

    if (!el)
      return;

    el.style.height = "0px";
    el.style.height = el.scrollHeight + "px";
  }, [input]);

  useEffect(() => {
    const handleChunk = (chunk) => {
      setMessages((prev) => {
        const updated = [...prev];
        const lastIndex = updated.length - 1;
        const last = updated[lastIndex];

        if (last?.streaming) {
          updated[lastIndex] = {
            ...last,
            text: last.text + chunk
          };
        }

        return updated;
      });
    };

    const handleDone = () => {
      setMessages((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];

        if (last?.streaming)
          last.streaming = false;

        return updated;
      });

      setIsLoading(false);
    };

    const handleError = () => {
      setIsLoading(false);
    }

    socket.on("ai:chunk", handleChunk);
    socket.on("ai:done", handleDone);
    socket.on("ai:error", handleError);

    return () => {
      socket.off("ai:chunk", handleChunk);
      socket.off("ai:done", handleDone);
      socket.off("ai:error", handleError);
    }
  }, []);

  if (!model)
    return <div>No model selected</div>;

  return (
    <div className="chat">
      {/* Display Area */}
      <div className="chat__display" ref={displayRef}>
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`chat__message chat__message--${msg.sender}`}
          >
            <ReactMarkdown
              components={{
                code({ inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || "");

                  return !inline && match ? (
                    <SyntaxHighlighter
                      style={oneDark}
                      language={match[1]}
                      PreTag="div"
                    >
                      {String(children).replace(/\n$/, "")}
                    </SyntaxHighlighter>
                  ) : (
                    <code className="chat__inline-code" {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {msg.text}
            </ReactMarkdown>
          </div>
        ))}

        {/* Typing indicator */}
        {isLoading && (
          <div className="chat__message chat__message--sage chat__typing">
            Thinking
            <span className="chat__dots">
              <i></i><i></i><i></i>
            </span>
          </div>
        )}
      </div>

      {/* Input Control */}
      <div className="chat__control">
        <textarea
          ref={textAreaRef}
          placeholder="How can I help...."
          className="chat__control__text-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          disabled={isLoading}
          rows={1}
        />
        <button
          className="chat__control__submit-btn"
          onClick={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? "Generating..." : "Send"}
        </button>
      </div>
    </div>
  );
}