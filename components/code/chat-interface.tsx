"use client"

import type React from "react"
import { useRef, useEffect, useState } from "react"
import { useChat } from "@ai-sdk/react"
import { motion, AnimatePresence } from "framer-motion"
import { Send, Loader2, Sparkles, Trash2, Code, FileCode, Terminal, Wand2, Paperclip, X } from "lucide-react"
import { MessageRenderer } from "./message-renderer"
import { useCodeStore } from "@/lib/code-store"

const quickPrompts = [
  {
    icon: FileCode,
    label: "Next.js API Route",
    prompt: "Create a Next.js API route with proper error handling and TypeScript types",
  },
  {
    icon: Terminal,
    label: "React Hook",
    prompt: "Build a custom React hook for managing form state with validation",
  },
  {
    icon: Code,
    label: "TypeScript Utility",
    prompt: "Write TypeScript utility types for handling API responses",
  },
  {
    icon: Wand2,
    label: "Tailwind Component",
    prompt: "Create a reusable button component with Tailwind CSS variants",
  },
]

interface ChatInterfaceProps {
  onCodeGenerated?: (files: { name: string; path: string; content: string; language: string }[]) => void
}

export function ChatInterface({ onCodeGenerated }: ChatInterfaceProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [attachedFiles, setAttachedFiles] = useState<{ name: string; content: string }[]>([])
  const [localInput, setLocalInput] = useState("")

  const { selectedModel } = useCodeStore()

  const { messages, input, handleInputChange, handleSubmit, isLoading, setMessages, setInput } = useChat({
    api: "/api/chat",
    body: {
      model: selectedModel,
      attachments: attachedFiles,
    },
    onFinish: (message) => {
      const codeBlockRegex = /```(\w+)?\s*(?:file="([^"]+)")?\n([\s\S]*?)```/g
      const files: { name: string; path: string; content: string; language: string }[] = []
      let match

      while ((match = codeBlockRegex.exec(message.content)) !== null) {
        const language = match[1] || "text"
        const filePath = match[2] || `code.${language}`
        const content = match[3].trim()
        const fileName = filePath.split("/").pop() || filePath

        files.push({
          name: fileName,
          path: filePath,
          content,
          language,
        })
      }

      if (files.length > 0 && onCodeGenerated) {
        onCodeGenerated(files)
      }
    },
  })

  useEffect(() => {
    if (input !== undefined) {
      setLocalInput(input)
    }
  }, [input])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleLocalInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setLocalInput(e.target.value)
    handleInputChange(e)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      if (localInput.trim()) {
        handleSubmit(e as unknown as React.FormEvent)
      }
    }
  }

  const clearChat = () => {
    setMessages([])
    setAttachedFiles([])
  }

  const handleQuickPrompt = (prompt: string) => {
    setLocalInput(prompt)
    setInput(prompt)
    inputRef.current?.focus()
  }

  const handleFileAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    const newAttachments: { name: string; content: string }[] = []

    for (const file of Array.from(files)) {
      const content = await file.text()
      newAttachments.push({ name: file.name, content })
    }

    setAttachedFiles((prev) => [...prev, ...newAttachments])
  }

  const removeAttachment = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (localInput.trim()) {
      handleSubmit(e)
      setAttachedFiles([])
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6">
        <AnimatePresence mode="popLayout">
          {messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="h-full flex flex-col items-center justify-center text-center px-4"
            >
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-3xl blur-2xl opacity-30" />
                <div className="relative w-20 h-20 bg-gradient-to-br from-cyan-500 to-teal-500 rounded-3xl flex items-center justify-center">
                  <Code className="w-10 h-10 text-white" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">AEON Code</h2>
              <p className="text-white/60 mb-8 max-w-md">
                Your AI-powered development assistant. Generate code, debug issues, and build faster with the power of
                AEON.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
                {quickPrompts.map((item, index) => {
                  const Icon = item.icon
                  return (
                    <motion.button
                      key={item.label}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      onClick={() => handleQuickPrompt(item.prompt)}
                      className="group relative flex items-center gap-3 p-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-500/30 rounded-xl text-left transition-all"
                    >
                      <div className="w-10 h-10 bg-gradient-to-br from-cyan-500/20 to-teal-500/20 rounded-lg flex items-center justify-center group-hover:from-cyan-500/30 group-hover:to-teal-500/30 transition-colors">
                        <Icon className="w-5 h-5 text-cyan-400" />
                      </div>
                      <span className="text-sm text-white/80 group-hover:text-white transition-colors">
                        {item.label}
                      </span>
                    </motion.button>
                  )
                })}
              </div>
            </motion.div>
          ) : (
            messages.map((message) => <MessageRenderer key={message.id} message={message} />)
          )}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3 text-cyan-400"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center">
              <Loader2 className="w-5 h-5 text-white animate-spin" />
            </div>
            <span className="text-sm">AEON is generating code...</span>
          </motion.div>
        )}
      </div>

      <div className="p-4 border-t border-white/10">
        {messages.length > 0 && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={clearChat}
            className="mb-3 flex items-center gap-2 px-3 py-1.5 text-xs text-white/40 hover:text-white/60 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear chat
          </motion.button>
        )}

        <AnimatePresence>
          {attachedFiles.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-wrap gap-2 mb-3"
            >
              {attachedFiles.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/20 border border-cyan-500/30 rounded-lg"
                >
                  <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-xs text-cyan-300">{file.name}</span>
                  <button
                    onClick={() => removeAttachment(index)}
                    className="p-0.5 hover:bg-white/10 rounded transition-colors"
                  >
                    <X className="w-3 h-3 text-white/60" />
                  </button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleFormSubmit} className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-teal-500/20 rounded-2xl blur-xl opacity-50" />
          <div className="relative flex items-end gap-3 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-3">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileAttach}
              className="hidden"
              accept=".tsx,.ts,.jsx,.js,.json,.md,.css,.html,.txt,.py"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-shrink-0 w-11 h-11 flex items-center justify-center hover:bg-white/10 rounded-xl transition-colors"
            >
              <Paperclip className="w-5 h-5 text-white/60" />
            </button>

            <textarea
              ref={inputRef}
              value={localInput}
              onChange={handleLocalInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Ask AEON to generate code..."
              rows={1}
              className="flex-1 bg-transparent text-white placeholder:text-white/40 resize-none outline-none text-sm min-h-[44px] max-h-[200px] py-2 px-2"
              style={{ height: "auto" }}
            />
            <motion.button
              type="submit"
              disabled={isLoading || !localInput.trim()}
              className="flex-shrink-0 w-11 h-11 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-xl flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              ) : (
                <Send className="w-5 h-5 text-white" />
              )}
            </motion.button>
          </div>
        </form>

        <p className="mt-3 text-xs text-center text-white/30 flex items-center justify-center gap-1">
          <Sparkles className="w-3 h-3" />
          Powered by AEON — Advanced Efficient Optimized Network
        </p>
      </div>
    </div>
  )
}
