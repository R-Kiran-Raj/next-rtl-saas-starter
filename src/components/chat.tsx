"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { ArrowUp, Check, Copy, RotateCcw, Sparkles, Square, SquarePen } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Streamdown } from "streamdown";
import "streamdown/styles.css";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { cn } from "@/lib/utils";

type Labels = Dictionary["dashboard"]["assistant"];

export function Chat({ locale, labels, demoMode }: { locale: Locale; labels: Labels; demoMode: boolean }) {
  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/chat", body: { locale } }), [locale]);
  const { messages, sendMessage, status, stop, error, regenerate, setMessages, clearError } = useChat({
    transport,
  });
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  async function copy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // The clipboard needs a secure context; leave the label as it is.
      return;
    }
    setCopiedId(id);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopiedId(null), 1500);
  }

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    sendMessage({ text: trimmed });
    setInput("");
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    send(input);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send(input);
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-8rem)] max-w-4xl flex-col">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            {labels.title}
            {demoMode && (
              <span
                title={labels.demoHint}
                className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400"
              >
                {labels.demoBadge}
              </span>
            )}
          </h1>
          <p className="text-muted-foreground mt-1">{labels.subtitle}</p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              stop();
              clearError();
              setMessages([]);
            }}
            className="border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium"
          >
            <SquarePen className="size-4" />
            {labels.newChat}
          </button>
        )}
      </div>

      <div className="border-border bg-card mt-6 flex-1 overflow-y-auto rounded-2xl border">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-6 p-6 text-center">
            <span className="bg-primary/10 text-primary grid size-12 place-items-center rounded-2xl">
              <Sparkles className="size-6" />
            </span>
            <div>
              <h2 className="text-lg font-semibold">{labels.emptyTitle}</h2>
              <p className="text-muted-foreground mt-1 text-sm">{labels.emptyBody}</p>
              {demoMode && (
                <p className="mt-3 text-xs text-amber-700 dark:text-amber-400">{labels.demoHint}</p>
              )}
            </div>
            <div className="grid w-full max-w-2xl gap-3 sm:grid-cols-2">
              {labels.suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  dir="auto"
                  onClick={() => send(suggestion)}
                  className="border-border hover:border-primary/50 hover:bg-muted rounded-xl border px-4 py-3 text-start text-sm transition"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6 p-4 sm:p-6" aria-live="polite">
            {messages.map((message, index) => {
              const isUser = message.role === "user";
              const isStreaming = status === "streaming" && index === messages.length - 1;
              const text = message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");
              return (
                <div key={message.id} className={cn("flex gap-3", isUser ? "justify-end" : "justify-start")}>
                  {!isUser && (
                    <span className="bg-primary/10 text-primary mt-1 grid size-8 shrink-0 place-items-center rounded-full">
                      <Sparkles className="size-4" />
                    </span>
                  )}
                  <div className={cn("group flex min-w-0 flex-col", !isUser && "items-start")}>
                    <div
                      dir="auto"
                      className={cn(
                        "min-w-0 rounded-2xl px-4 py-3 text-sm",
                        isUser
                          ? "bg-primary text-primary-foreground max-w-[80%] rounded-se-sm whitespace-pre-wrap"
                          : "chat-markdown bg-muted max-w-[90%] rounded-ss-sm",
                      )}
                    >
                      {isUser ? text : <Streamdown isAnimating={isStreaming}>{text}</Streamdown>}
                    </div>
                    {!isUser && text.length > 0 && (
                      <button
                        type="button"
                        onClick={() => copy(message.id, text)}
                        aria-label={copiedId === message.id ? labels.copied : labels.copy}
                        title={copiedId === message.id ? labels.copied : labels.copy}
                        className="text-muted-foreground hover:text-foreground focus-visible:text-foreground mt-1 inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs transition-opacity motion-reduce:transition-none sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                      >
                        {copiedId === message.id ? (
                          <Check className="size-3.5" aria-hidden />
                        ) : (
                          <Copy className="size-3.5" aria-hidden />
                        )}
                        {copiedId === message.id ? labels.copied : labels.copy}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {status === "submitted" && (
              <div className="flex gap-3">
                <span className="bg-primary/10 text-primary grid size-8 place-items-center rounded-full">
                  <Sparkles className="size-4 animate-pulse" />
                </span>
                <div className="bg-muted flex items-center gap-1 rounded-2xl rounded-ss-sm px-4 py-3">
                  {[0, 150, 300].map((delay) => (
                    <span
                      key={delay}
                      className="bg-muted-foreground size-1.5 animate-bounce rounded-full"
                      style={{ animationDelay: `${delay}ms` }}
                    />
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-400"
              >
                {labels.error}
                <button
                  type="button"
                  onClick={() => regenerate()}
                  className="inline-flex items-center gap-1.5 font-medium hover:underline"
                >
                  <RotateCcw className="size-4" />
                  {labels.retry}
                </button>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>

      <form
        onSubmit={onSubmit}
        className="border-border bg-card focus-within:border-primary focus-within:ring-primary/20 mt-4 flex items-end gap-2 rounded-2xl border p-2 focus-within:ring-2"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          dir="auto"
          rows={1}
          placeholder={labels.placeholder}
          aria-label={labels.placeholder}
          className="placeholder:text-muted-foreground field-sizing-content max-h-40 min-h-10 flex-1 resize-none bg-transparent px-3 py-2 text-sm outline-none"
        />
        {busy ? (
          <button
            type="button"
            onClick={stop}
            aria-label={labels.stop}
            title={labels.stop}
            className="bg-foreground text-background grid size-10 shrink-0 place-items-center rounded-xl"
          >
            <Square className="size-4 fill-current" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            aria-label={labels.send}
            title={labels.send}
            className="bg-primary text-primary-foreground grid size-10 shrink-0 place-items-center rounded-xl transition hover:opacity-90 disabled:opacity-40"
          >
            <ArrowUp className="size-4" />
          </button>
        )}
      </form>
    </div>
  );
}
