"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Settings, Share2, FolderOpen, Eye, EyeOff, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { ChatInterface } from "@/components/code/chat-interface"
import { CodePreview } from "@/components/code/code-preview"
import { ModelSelector } from "@/components/code/model-selector"
import { ProjectSidebar } from "@/components/code/project-sidebar"
import { SettingsModal } from "@/components/code/settings-modal"
import { useCodeStore, type CodeFile } from "@/lib/code-store"
import WarpBackground from "@/components/layout/warp-background"

export default function CodePage() {
  const [showSidebar, setShowSidebar] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showPreview, setShowPreview] = useState(true)
  const [generatedFiles, setGeneratedFiles] = useState<CodeFile[]>([])

  const { getCurrentProject, createProject, currentProjectId, addFileToProject, projects } = useCodeStore()

  const currentProject = getCurrentProject()

  // Create default project if none exists
  useEffect(() => {
    if (projects.length === 0) {
      createProject("Untitled Project")
    }
  }, [projects.length, createProject])

  const handleCodeGenerated = (files: { name: string; path: string; content: string; language: string }[]) => {
    const codeFiles: CodeFile[] = files.map((f) => ({
      name: f.name,
      path: f.path,
      content: f.content,
      language: f.language,
    }))

    setGeneratedFiles(codeFiles)

    // Add files to current project
    if (currentProjectId) {
      files.forEach((file) => {
        addFileToProject(currentProjectId, file)
      })
    }
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      <WarpBackground />

      <div className="relative z-10 h-screen flex flex-col">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-shrink-0 p-4 lg:p-6 border-b border-white/10 bg-black/20 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {/* Back to app button */}
              <Link
                href="/studio"
                className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-cyan-400" />
                <span className="text-sm text-white hidden sm:inline">Back to App</span>
              </Link>

              {/* Project selector */}
              <button
                onClick={() => setShowSidebar(true)}
                className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors"
              >
                <FolderOpen className="w-4 h-4 text-cyan-400" />
                <span className="text-sm text-white truncate max-w-[150px]">
                  {currentProject?.name || "Select Project"}
                </span>
              </button>

              {/* Model selector */}
              <ModelSelector />
            </div>

            <div className="flex items-center gap-2">
              {/* Preview toggle */}
              <button
                onClick={() => setShowPreview(!showPreview)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                  showPreview
                    ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                    : "bg-white/5 text-white/60 hover:bg-white/10 border border-white/10"
                }`}
              >
                {showPreview ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                <span className="text-sm hidden sm:inline">Preview</span>
              </button>

              {/* Settings */}
              <button
                onClick={() => setShowSettings(true)}
                className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors"
              >
                <Settings className="w-4 h-4 text-white/60" />
              </button>

              {/* Share */}
              <button
                onClick={() => setShowSettings(true)}
                className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 rounded-lg transition-colors"
              >
                <Share2 className="w-4 h-4 text-white" />
                <span className="text-sm text-white hidden sm:inline">Share</span>
              </button>
            </div>
          </div>

          {/* Title */}
          <div className="mt-4">
            <h1 className="text-2xl lg:text-3xl font-bold text-white flex items-center gap-3">
              AEON Code
              <span className="px-2 py-0.5 text-xs font-medium bg-gradient-to-r from-cyan-500/20 to-teal-500/20 border border-cyan-500/30 rounded-full text-cyan-300">
                SDK
              </span>
            </h1>
            <p className="text-white/60 mt-1">AI-powered code generation and development assistant</p>
          </div>
        </motion.div>

        {/* Main content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Chat interface - now takes full width */}
          <div className={`flex-1 overflow-hidden ${showPreview && generatedFiles.length > 0 ? "lg:w-1/2" : "w-full"}`}>
            <ChatInterface onCodeGenerated={handleCodeGenerated} />
          </div>

          {/* Preview panel */}
          <AnimatePresence>
            {showPreview && generatedFiles.length > 0 && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "50%" }}
                exit={{ opacity: 0, width: 0 }}
                className="hidden lg:block border-l border-white/10 overflow-hidden"
              >
                <div className="h-full p-4">
                  <CodePreview files={generatedFiles} onClose={() => setGeneratedFiles([])} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile preview (fullscreen) */}
        <AnimatePresence>
          {showPreview && generatedFiles.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: "100%" }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: "100%" }}
              className="fixed inset-0 z-50 lg:hidden bg-black"
            >
              <CodePreview files={generatedFiles} onClose={() => setGeneratedFiles([])} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Project sidebar */}
        <ProjectSidebar isOpen={showSidebar} onClose={() => setShowSidebar(false)} />

        {/* Settings modal */}
        <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
      </div>
    </div>
  )
}
