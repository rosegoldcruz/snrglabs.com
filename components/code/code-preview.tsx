"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Copy, Check, Download, Monitor, Code, FileCode, X, Maximize2, Minimize2 } from "lucide-react"
import { useCodeStore, type CodeFile } from "@/lib/code-store"

interface CodePreviewProps {
  files: CodeFile[]
  onClose?: () => void
}

export function CodePreview({ files, onClose }: CodePreviewProps) {
  const [view, setView] = useState<"preview" | "code">("preview")
  const [copied, setCopied] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const { activeFileIndex, setActiveFileIndex } = useCodeStore()

  const activeFile = files[activeFileIndex] || files[0]

  const handleCopy = async () => {
    if (activeFile) {
      await navigator.clipboard.writeText(activeFile.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleDownload = () => {
    if (activeFile) {
      const blob = new Blob([activeFile.content], { type: "text/plain" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = activeFile.name
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  const handleDownloadAll = () => {
    files.forEach((file) => {
      const blob = new Blob([file.content], { type: "text/plain" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = file.name
      a.click()
      URL.revokeObjectURL(url)
    })
  }

  const previewContent = useMemo(() => {
    const htmlFile = files.find((f) => f.language === "html" || f.name.endsWith(".html"))
    if (htmlFile) {
      return htmlFile.content
    }

    const tsxFile = files.find((f) => f.name.endsWith(".tsx") || f.name.endsWith(".jsx"))
    if (tsxFile) {
      return `
        <html>
          <head>
            <style>
              body { 
                font-family: system-ui, sans-serif; 
                background: #0a0a0a; 
                color: white;
                padding: 2rem;
                display: flex;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
                margin: 0;
              }
              .preview-notice {
                text-align: center;
                opacity: 0.6;
              }
            </style>
          </head>
          <body>
            <div class="preview-notice">
              <p>React component preview</p>
              <p style="font-size: 0.875rem; opacity: 0.6;">Deploy to see live preview</p>
            </div>
          </body>
        </html>
      `
    }

    return `
      <html>
        <head>
          <style>
            body { 
              font-family: system-ui, sans-serif; 
              background: #0a0a0a; 
              color: white;
              padding: 2rem;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
            }
          </style>
        </head>
        <body>
          <div style="text-align: center; opacity: 0.6;">
            <p>No preview available</p>
            <p style="font-size: 0.875rem;">Switch to Code view to see the generated code</p>
          </div>
        </body>
      </html>
    `
  }, [files])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`flex flex-col bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden ${
        isFullscreen ? "fixed inset-4 z-50" : "h-full"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-white/10 bg-white/5">
        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex items-center bg-white/5 rounded-lg p-1">
            <button
              onClick={() => setView("preview")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                view === "preview" ? "bg-white/10 text-white" : "text-white/60 hover:text-white"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Preview
            </button>
            <button
              onClick={() => setView("code")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                view === "code" ? "bg-white/10 text-white" : "text-white/60 hover:text-white"
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              Code
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            onClick={files.length > 1 ? handleDownloadAll : handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Download{files.length > 1 ? " All" : ""}
          </button>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* File tabs */}
      {files.length > 1 && view === "code" && (
        <div className="flex items-center gap-1 p-2 border-b border-white/10 bg-white/5 overflow-x-auto">
          {files.map((file, index) => (
            <button
              key={file.path}
              onClick={() => setActiveFileIndex(index)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                index === activeFileIndex
                  ? "bg-cyan-500/20 text-cyan-400"
                  : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              {file.name}
            </button>
          ))}
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {view === "preview" ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <iframe
                srcDoc={previewContent}
                className="w-full h-full border-0 bg-[#0a0a0a]"
                sandbox="allow-scripts"
                title="Preview"
              />
            </motion.div>
          ) : (
            <motion.div
              key="code"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full overflow-auto"
            >
              <pre className="p-4 text-sm text-white/90 font-mono whitespace-pre-wrap">
                <code>{activeFile?.content || "No code generated yet"}</code>
              </pre>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
