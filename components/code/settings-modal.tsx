"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Settings, Github, Globe, Share2, Copy, Check, ExternalLink } from "lucide-react"
import { useCodeStore } from "@/lib/code-store"

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [copied, setCopied] = useState(false)
  const [githubRepo, setGithubRepo] = useState("")
  const [isPublishing, setIsPublishing] = useState(false)

  const { getCurrentProject, publishProject } = useCodeStore()
  const project = getCurrentProject()

  const handlePublish = async () => {
    if (!project) return
    setIsPublishing(true)

    // Simulate publish
    await new Promise((resolve) => setTimeout(resolve, 1500))
    publishProject(project.id)
    setIsPublishing(false)
  }

  const handleCopyShareLink = async () => {
    if (project?.shareUrl) {
      await navigator.clipboard.writeText(project.shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleGithubPush = () => {
    window.open(`https://github.com/new?name=${project?.name || "aeon-project"}`, "_blank")
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg bg-black/90 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-500/20 to-teal-500/20 rounded-xl flex items-center justify-center">
                <Settings className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">Project Settings</h2>
                <p className="text-sm text-white/60">{project?.name || "No project selected"}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
              <X className="w-5 h-5 text-white/60" />
            </button>
          </div>

          {/* Content */}
          <div className="p-4 space-y-6">
            {/* Share Section */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-white flex items-center gap-2">
                <Share2 className="w-4 h-4 text-cyan-400" />
                Share Project
              </h3>

              {project?.isPublic ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    defaultValue={project.shareUrl || ""}
                    className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white cursor-default"
                  />
                  <button
                    onClick={handleCopyShareLink}
                    className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-white/60" />}
                  </button>
                </div>
              ) : (
                <button
                  onClick={handlePublish}
                  disabled={isPublishing || !project}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 rounded-xl text-sm font-medium text-white transition-all disabled:opacity-50"
                >
                  {isPublishing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Globe className="w-4 h-4" />
                      Publish to Web
                    </>
                  )}
                </button>
              )}
            </div>

            {/* GitHub Section */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-white flex items-center gap-2">
                <Github className="w-4 h-4 text-white/80" />
                GitHub Integration
              </h3>

              <div className="space-y-2">
                <input
                  type="text"
                  value={githubRepo}
                  onChange={(e) => setGithubRepo(e.target.value)}
                  placeholder="username/repository"
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-white/40 outline-none focus:border-cyan-500/50"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleGithubPush}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-sm text-white transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    Create New Repo
                  </button>
                  <button
                    disabled={!githubRepo}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-sm text-white transition-colors disabled:opacity-50"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Push to Repo
                  </button>
                </div>
              </div>
            </div>

            {/* Project Info */}
            {project && (
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-white">Project Info</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-white/5 rounded-xl">
                    <p className="text-xs text-white/40">Files</p>
                    <p className="text-lg font-semibold text-white">{project.files.length}</p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl">
                    <p className="text-xs text-white/40">Messages</p>
                    <p className="text-lg font-semibold text-white">{project.messages.length}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
