"use client"

import type React from "react"

import { motion } from "framer-motion"
import { Bot, User, Sparkles } from "lucide-react"
import { CodeBlock } from "./code-block"
import type { UIMessage } from "ai"

interface MessageRendererProps {
  message: UIMessage
}

export function MessageRenderer({ message }: MessageRendererProps) {
  const isUser = message.role === "user"

  // Parse code blocks from content
  const renderContent = (content: string) => {
    const parts: React.ReactNode[] = []
    const codeBlockRegex = /```(\w+)?\n?([\s\S]*?)```/g
    let lastIndex = 0
    let match

    while ((match = codeBlockRegex.exec(content)) !== null) {
      // Add text before code block
      if (match.index > lastIndex) {
        const text = content.slice(lastIndex, match.index)
        parts.push(
          <span key={`text-${lastIndex}`} className="whitespace-pre-wrap">
            {text}
          </span>,
        )
      }

      // Add code block
      const language = match[1] || "text"
      const code = match[2].trim()
      parts.push(<CodeBlock key={`code-${match.index}`} code={code} language={language} />)

      lastIndex = match.index + match[0].length
    }

    // Add remaining text
    if (lastIndex < content.length) {
      parts.push(
        <span key={`text-${lastIndex}`} className="whitespace-pre-wrap">
          {content.slice(lastIndex)}
        </span>,
      )
    }

    return parts.length > 0 ? parts : content
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-4 ${isUser ? "flex-row-reverse" : ""}`}
    >
      {/* Avatar */}
      <div
        className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
          isUser ? "bg-gradient-to-br from-purple-500 to-pink-500" : "bg-gradient-to-br from-cyan-500 to-teal-500"
        }`}
      >
        {isUser ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
      </div>

      {/* Message content */}
      <div className={`flex-1 ${isUser ? "text-right" : ""}`}>
        <div className="flex items-center gap-2 mb-1">
          <span className={`text-sm font-medium ${isUser ? "text-purple-300 ml-auto" : "text-cyan-300"}`}>
            {isUser ? "You" : "AEON Code"}
          </span>
          {!isUser && <Sparkles className="w-3.5 h-3.5 text-cyan-400" />}
        </div>
        <div
          className={`relative p-4 rounded-2xl ${
            isUser ? "bg-purple-500/20 border border-purple-500/30 ml-12" : "bg-white/5 border border-white/10 mr-12"
          }`}
        >
          <div className="text-sm text-white/90 leading-relaxed">
            {typeof message.content === "string" ? renderContent(message.content) : message.content}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
