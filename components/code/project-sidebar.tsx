"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Folder, Trash2, Copy, MoreVertical, Clock, Code, ChevronRight } from "lucide-react"
import { useCodeStore } from "@/lib/code-store"

interface ProjectSidebarProps {
  isOpen: boolean
  onClose: () => void
}

export function ProjectSidebar({ isOpen, onClose }: ProjectSidebarProps) {
  const [newProjectName, setNewProjectName] = useState("")
  const [showNewProject, setShowNewProject] = useState(false)
  const [menuOpen, setMenuOpen] = useState<string | null>(null)

  const { projects, currentProjectId, createProject, deleteProject, setCurrentProject, duplicateProject } =
    useCodeStore()

  const handleCreateProject = () => {
    if (newProjectName.trim()) {
      createProject(newProjectName.trim())
      setNewProjectName("")
      setShowNewProject(false)
    }
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ type: "spring", damping: 20 }}
            className="fixed left-0 top-0 bottom-0 w-80 bg-black/90 backdrop-blur-xl border-r border-white/10 z-50 flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">Projects</h2>
                <button
                  onClick={() => setShowNewProject(true)}
                  className="p-2 bg-cyan-500/20 hover:bg-cyan-500/30 rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4 text-cyan-400" />
                </button>
              </div>

              {/* New project input */}
              <AnimatePresence>
                {showNewProject && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-2"
                  >
                    <input
                      type="text"
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      placeholder="Project name..."
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-white/40 outline-none focus:border-cyan-500/50"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleCreateProject()
                        if (e.key === "Escape") setShowNewProject(false)
                      }}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handleCreateProject}
                        className="flex-1 px-3 py-1.5 bg-cyan-500 hover:bg-cyan-600 rounded-lg text-xs font-medium text-white transition-colors"
                      >
                        Create
                      </button>
                      <button
                        onClick={() => setShowNewProject(false)}
                        className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-xs text-white/60 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Projects list */}
            <div className="flex-1 overflow-y-auto p-2">
              {projects.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-4">
                  <Folder className="w-12 h-12 text-white/20 mb-3" />
                  <p className="text-sm text-white/40">No projects yet</p>
                  <p className="text-xs text-white/30 mt-1">Create a new project to get started</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {projects.map((project) => (
                    <div
                      key={project.id}
                      className={`group relative rounded-xl transition-colors ${
                        project.id === currentProjectId ? "bg-cyan-500/20" : "hover:bg-white/5"
                      }`}
                    >
                      <button
                        onClick={() => {
                          setCurrentProject(project.id)
                          onClose()
                        }}
                        className="w-full p-3 text-left"
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              project.id === currentProjectId ? "bg-cyan-500/30" : "bg-white/10"
                            }`}
                          >
                            <Code
                              className={`w-5 h-5 ${
                                project.id === currentProjectId ? "text-cyan-400" : "text-white/60"
                              }`}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-sm font-medium truncate ${
                                project.id === currentProjectId ? "text-cyan-400" : "text-white"
                              }`}
                            >
                              {project.name}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <Clock className="w-3 h-3 text-white/40" />
                              <span className="text-xs text-white/40">{formatDate(project.updatedAt)}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-white/30">{project.files.length} files</span>
                              <span className="text-xs text-white/30">{project.messages.length} messages</span>
                            </div>
                          </div>
                        </div>
                      </button>

                      {/* Actions menu */}
                      <div className="absolute top-2 right-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setMenuOpen(menuOpen === project.id ? null : project.id)
                          }}
                          className="p-1.5 opacity-0 group-hover:opacity-100 hover:bg-white/10 rounded-lg transition-all"
                        >
                          <MoreVertical className="w-4 h-4 text-white/60" />
                        </button>

                        <AnimatePresence>
                          {menuOpen === project.id && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.95 }}
                              className="absolute right-0 top-full mt-1 w-36 bg-black/90 backdrop-blur-xl border border-white/10 rounded-lg overflow-hidden z-10 shadow-xl"
                            >
                              <button
                                onClick={() => {
                                  duplicateProject(project.id)
                                  setMenuOpen(null)
                                }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/80 hover:bg-white/10 transition-colors"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                Duplicate
                              </button>
                              <button
                                onClick={() => {
                                  deleteProject(project.id)
                                  setMenuOpen(null)
                                }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 lg:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-white/60" />
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
