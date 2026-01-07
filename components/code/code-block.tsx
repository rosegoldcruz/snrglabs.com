"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Check, Copy, Terminal } from "lucide-react"

interface CodeBlockProps {
  code: string
  language?: string
  filename?: string
}

export function CodeBlock({ code, language = "typescript", filename }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="relative group my-4">
      <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-xl blur-xl opacity-50" />
      <div className="relative bg-black/60 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <span className="text-sm text-white/60 font-mono">{filename || language}</span>
          </div>
          <motion.button
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/5 hover:bg-white/10 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 text-white/60" />}
            <span className="text-xs text-white/60">{copied ? "Copied!" : "Copy"}</span>
          </motion.button>
        </div>
        {/* Code content */}
        <pre className="p-4 overflow-x-auto">
          <code className="text-sm font-mono text-cyan-100/90 leading-relaxed">{code}</code>
        </pre>
      </div>
    </div>
  )
}
