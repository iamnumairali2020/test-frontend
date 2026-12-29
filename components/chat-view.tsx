"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUp, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  ChainOfThought,
  ChainOfThoughtContent,
  ChainOfThoughtItem,
  ChainOfThoughtStep,
  ChainOfThoughtTrigger,
} from "@/components/ui/chain-of-thought"
import {
  ChatContainerContent,
  ChatContainerRoot,
  ChatContainerScrollAnchor,
} from "@/components/ui/chat-container"
import { Markdown } from "@/components/ui/markdown"
import { Message, MessageContent } from "@/components/ui/message"
import {
  PromptInput,
  PromptInputActions,
  PromptInputTextarea,
} from "@/components/ui/prompt-input"
import { PromptSuggestion } from "@/components/ui/prompt-suggestion"
import { ScrollButton } from "@/components/ui/scroll-button"
import { cn } from "@/lib/utils"

const SUGGESTIONS = [
  "Summarize test_insights.csv",
  "Show Bronze to Gold row counts",
  "Find anomalies in sales_events.csv",
]

const THINKING_STEPS = [
  "Reading Gold summary table",
  "Checking row retention",
  "Drafting briefing",
]

const THINKING_MS = 3000
const STREAM_MS = 18

type ChatMessage = {
  id: string
  role: "user" | "assistant"
  content: string
  thinking?: boolean
}

function wait(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

function buildReply(prompt: string) {
  const lower = prompt.toLowerCase()

  if (lower.includes("sales_events") || lower.includes("anomal")) {
    return `I checked **sales_events.csv** against the same bronze-to-gold path used for **test_insights.csv**.

The source file landed with a complete event grain. After Clean, row retention stayed at **100%**, and Gold published **181** summary rows plus **181** timeseries rows.

A few amount spikes sit above the typical range, but they stay inside the accepted validation bounds. No rows were dropped for null \`user_id\` keys, and status values stayed within the known dimension set.

If you want a tighter pass, I can isolate the high-amount sessions in \`sales_events.csv\` next.`
  }

  if (lower.includes("row count") || lower.includes("bronze")) {
    return `Here are the Bronze to Gold row counts for **test_insights.csv**:

- **Bronze / Original table:** 1,999 rows, 10 columns
- **Silver / Test Insights:** 1,999 rows, 10 columns, 100% retained
- **Gold / summary:** 181 rows
- **Gold / timeseries:** 181 rows

Clean, Profile, Classify, and Validate kept every source row. The drop happens at Aggregate, where event-level records roll up into the two Gold grains.`
  }

  return `**test_insights.csv** is the bronze source for this workspace. The original table has **1,999** rows and **10** columns, including \`event_ts\`, \`user_id\`, \`session_id\`, \`amount\`, and \`status\`.

The run cleaned types and blank keys without losing rows, then profiled completeness, validity, and uniqueness for silver. Gold wrote two outputs from that prepared dataset:

- \`gold.summary\` with **181** rows
- \`gold.timeseries\` with **181** rows

Processing finished with no blocking validation errors. The useful readout is that retention held through silver, and the row reduction is expected once events are aggregated for reporting.`
}

function chunkText(text: string) {
  return text.split(/(\s+)/).filter(Boolean)
}

function Composer({
  value,
  onValueChange,
  onSubmit,
  disabled,
  pill = false,
}: {
  value: string
  onValueChange: (value: string) => void
  onSubmit: () => void
  disabled: boolean
  pill?: boolean
}) {
  const canSend = value.trim().length > 0 && !disabled

  if (pill) {
    return (
      <PromptInput
        value={value}
        onValueChange={onValueChange}
        onSubmit={onSubmit}
        isLoading={disabled}
        maxHeight={160}
        className={cn(
          "flex min-h-[52px] w-full max-w-2xl items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-2 shadow-xs transition-shadow focus-within:border-zinc-300"
        )}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Attach file or dataset"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
          onClick={(event) => event.stopPropagation()}
        >
          <Plus className="size-4 h-4 w-4" />
        </Button>
        <PromptInputTextarea
          placeholder="Ask Tezuro"
          rows={1}
          className="max-h-[160px] min-h-[24px] flex-1 resize-none border-0 bg-transparent py-1.5 text-[14px] text-zinc-900 shadow-none placeholder:text-zinc-500 focus-visible:ring-0 focus-visible:outline-none"
        />
        <Button
          type="button"
          size="icon"
          aria-label="Send"
          disabled={!canSend}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-white hover:bg-zinc-800 disabled:bg-zinc-100 disabled:text-zinc-400"
          onClick={onSubmit}
        >
          <ArrowUp className="size-4 h-4 w-4" />
        </Button>
      </PromptInput>
    )
  }

  return (
    <PromptInput
      value={value}
      onValueChange={onValueChange}
      onSubmit={onSubmit}
      isLoading={disabled}
      className="w-full rounded-3xl border-zinc-200 bg-white shadow-none"
    >
      <PromptInputTextarea
        placeholder="Ask Tezuro"
        className="min-h-[44px] text-sm text-zinc-900 placeholder:text-zinc-500"
      />
      <PromptInputActions className="justify-end px-1 pb-1">
        <Button
          type="button"
          size="icon"
          aria-label="Send"
          disabled={!canSend}
          className="size-8 rounded-full bg-zinc-900 text-white hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-500"
          onClick={onSubmit}
        >
          <ArrowUp className="size-4 h-4 w-4" />
        </Button>
      </PromptInputActions>
    </PromptInput>
  )
}

function AssistantThinking({ complete }: { complete: boolean }) {
  return (
    <ChainOfThought>
      <ChainOfThoughtStep>
        <ChainOfThoughtTrigger className="text-zinc-500 hover:text-zinc-900">
          {complete ? "Thinking · 3s" : "Thinking"}
        </ChainOfThoughtTrigger>
        <ChainOfThoughtContent>
          {THINKING_STEPS.map((step) => (
            <ChainOfThoughtItem key={step} className="text-zinc-500">
              {step}
            </ChainOfThoughtItem>
          ))}
        </ChainOfThoughtContent>
      </ChainOfThoughtStep>
    </ChainOfThought>
  )
}

export function ChatView() {
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const runIdRef = useRef(0)

  useEffect(() => {
    return () => {
      runIdRef.current += 1
    }
  }, [])

  async function sendMessage(raw: string) {
    const prompt = raw.trim()
    if (!prompt || isLoading) return

    const runId = runIdRef.current + 1
    runIdRef.current = runId
    const assistantId = crypto.randomUUID()

    setInput("")
    setIsLoading(true)
    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", content: prompt },
      {
        id: assistantId,
        role: "assistant",
        content: "",
        thinking: true,
      },
    ])

    await wait(THINKING_MS)
    if (runIdRef.current !== runId) return

    const reply = buildReply(prompt)
    let streamed = ""

    for (const chunk of chunkText(reply)) {
      streamed += chunk
      const snapshot = streamed
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId
            ? { ...message, content: snapshot, thinking: false }
            : message
        )
      )
      await wait(STREAM_MS)
      if (runIdRef.current !== runId) return
    }

    setIsLoading(false)
  }

  const isEmpty = messages.length === 0

  return (
    <div className="mx-auto flex h-[calc(100vh-4rem)] w-full max-w-3xl flex-col">
      {isEmpty ? (
        <div className="flex flex-1 flex-col items-center justify-center px-4">
          <h2 className="mb-6 text-2xl font-normal tracking-tight text-zinc-900">
            Ask Tezuro
          </h2>
          <Composer
            pill
            value={input}
            onValueChange={setInput}
            onSubmit={() => sendMessage(input)}
            disabled={isLoading}
          />
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <PromptSuggestion
                key={suggestion}
                className="h-8 border-zinc-200 bg-white px-3 text-xs font-normal text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                onClick={() => sendMessage(suggestion)}
              >
                {suggestion}
              </PromptSuggestion>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="relative min-h-0 flex-1">
            <ChatContainerRoot className="h-full flex-1 overflow-y-auto">
              <ChatContainerContent className="gap-6 px-4 py-6">
                {messages.map((message) =>
                  message.role === "user" ? (
                    <Message key={message.id} className="justify-end">
                      <MessageContent className="max-w-[80%] rounded-3xl bg-zinc-100 px-4 py-2 text-sm text-zinc-900 prose-none">
                        {message.content}
                      </MessageContent>
                    </Message>
                  ) : (
                    <Message
                      key={message.id}
                      className="flex-col items-start gap-2"
                    >
                      <AssistantThinking complete={!message.thinking} />
                      {message.content ? (
                        <Markdown className="w-full text-sm leading-6 text-zinc-900 [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-3 [&_strong]:font-medium [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
                          {message.content}
                        </Markdown>
                      ) : null}
                    </Message>
                  )
                )}
                <ChatContainerScrollAnchor />
              </ChatContainerContent>
              <div className="absolute right-4 bottom-4">
                <ScrollButton className="border-zinc-200 bg-white text-zinc-600 shadow-none hover:text-zinc-900" />
              </div>
            </ChatContainerRoot>
          </div>
          <div className="sticky bottom-0 bg-white px-4 pt-3 pb-4">
            <Composer
              value={input}
              onValueChange={setInput}
              onSubmit={() => sendMessage(input)}
              disabled={isLoading}
            />
          </div>
        </>
      )}
    </div>
  )
}
