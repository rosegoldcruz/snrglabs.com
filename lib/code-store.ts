import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface CodeFile {
  name: string
  path: string
  content: string
  language: string
}

export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

export interface Project {
  id: string
  name: string
  description: string
  files: CodeFile[]
  messages: ChatMessage[]
  createdAt: Date
  updatedAt: Date
  model: string
  isPublic: boolean
  shareUrl?: string
}

interface CodeStore {
  projects: Project[]
  currentProjectId: string | null
  selectedModel: string
  showPreview: boolean
  showCode: boolean
  activeFileIndex: number

  // Actions
  createProject: (name: string, description?: string) => string
  deleteProject: (id: string) => void
  setCurrentProject: (id: string) => void
  updateProject: (id: string, updates: Partial<Project>) => void
  addFileToProject: (projectId: string, file: CodeFile) => void
  updateFileInProject: (projectId: string, fileIndex: number, content: string) => void
  removeFileFromProject: (projectId: string, fileIndex: number) => void
  setSelectedModel: (model: string) => void
  setShowPreview: (show: boolean) => void
  setShowCode: (show: boolean) => void
  setActiveFileIndex: (index: number) => void
  getCurrentProject: () => Project | null
  publishProject: (id: string) => string
  duplicateProject: (id: string) => string
}

export const useCodeStore = create<CodeStore>()(
  persist(
    (set, get) => ({
      projects: [],
      currentProjectId: null,
      selectedModel: "anthropic/claude-sonnet-4-20250514",
      showPreview: true,
      showCode: true,
      activeFileIndex: 0,

      createProject: (name, description = "") => {
        const id = `project-${Date.now()}`
        const newProject: Project = {
          id,
          name,
          description,
          files: [],
          messages: [],
          createdAt: new Date(),
          updatedAt: new Date(),
          model: get().selectedModel,
          isPublic: false,
        }
        set((state) => ({
          projects: [newProject, ...state.projects],
          currentProjectId: id,
        }))
        return id
      },

      deleteProject: (id) => {
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
          currentProjectId: state.currentProjectId === id ? null : state.currentProjectId,
        }))
      },

      setCurrentProject: (id) => {
        set({ currentProjectId: id, activeFileIndex: 0 })
      },

      updateProject: (id, updates) => {
        set((state) => ({
          projects: state.projects.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: new Date() } : p)),
        }))
      },

      addFileToProject: (projectId, file) => {
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, files: [...p.files, file], updatedAt: new Date() } : p,
          ),
        }))
      },

      updateFileInProject: (projectId, fileIndex, content) => {
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId
              ? {
                  ...p,
                  files: p.files.map((f, i) => (i === fileIndex ? { ...f, content } : f)),
                  updatedAt: new Date(),
                }
              : p,
          ),
        }))
      },

      removeFileFromProject: (projectId, fileIndex) => {
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, files: p.files.filter((_, i) => i !== fileIndex), updatedAt: new Date() } : p,
          ),
          activeFileIndex: 0,
        }))
      },

      setSelectedModel: (model) => set({ selectedModel: model }),
      setShowPreview: (show) => set({ showPreview: show }),
      setShowCode: (show) => set({ showCode: show }),
      setActiveFileIndex: (index) => set({ activeFileIndex: index }),

      getCurrentProject: () => {
        const state = get()
        return state.projects.find((p) => p.id === state.currentProjectId) || null
      },

      publishProject: (id) => {
        const shareUrl = `https://aeon.snrglabs.com/share/${id}`
        set((state) => ({
          projects: state.projects.map((p) => (p.id === id ? { ...p, isPublic: true, shareUrl } : p)),
        }))
        return shareUrl
      },

      duplicateProject: (id) => {
        const project = get().projects.find((p) => p.id === id)
        if (!project) return ""
        const newId = `project-${Date.now()}`
        const duplicate: Project = {
          ...project,
          id: newId,
          name: `${project.name} (Copy)`,
          createdAt: new Date(),
          updatedAt: new Date(),
          isPublic: false,
          shareUrl: undefined,
        }
        set((state) => ({
          projects: [duplicate, ...state.projects],
          currentProjectId: newId,
        }))
        return newId
      },
    }),
    {
      name: "aeon-code-store",
    },
  ),
)
