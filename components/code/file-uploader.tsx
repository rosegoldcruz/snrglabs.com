"use client"

import type React from "react"

import { useCallback, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Upload, File, X, FileCode, FileText, ImageIcon } from "lucide-react"

const fileTypeIcons: Record<string, typeof FileCode> = {
  tsx: FileCode,
  ts: FileCode,
  jsx: FileCode,
  js: FileCode,
  json: FileText,
  md: FileText,
  css: FileCode,
  html: FileCode,
  png: ImageIcon,
  jpg: ImageIcon,
  svg: ImageIcon,
}

interface UploadedFile {
  name: string
  content: string
  type: string
}

interface FileUploaderProps {
  onFilesUploaded: (files: UploadedFile[]) => void
}

export function FileUploader({ onFilesUploaded }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const files = Array.from(e.dataTransfer.files)
    processFiles(files)
  }, [])

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : []
    processFiles(files)
  }

  const processFiles = async (files: File[]) => {
    const processed: UploadedFile[] = []

    for (const file of files) {
      const content = await file.text()
      const ext = file.name.split(".").pop() || ""
      processed.push({
        name: file.name,
        content,
        type: ext,
      })
    }

    setUploadedFiles((prev) => [...prev, ...processed])
    onFilesUploaded(processed)
  }

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const getFileIcon = (type: string) => {
    return fileTypeIcons[type] || File
  }

  return (
    <div className="space-y-3">
      <div
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-6 transition-all ${
          isDragging ? "border-cyan-500 bg-cyan-500/10" : "border-white/20 hover:border-white/30 bg-white/5"
        }`}
      >
        <input
          type="file"
          multiple
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          accept=".tsx,.ts,.jsx,.js,.json,.md,.css,.html,.txt,.py,.rs,.go"
        />
        <div className="flex flex-col items-center gap-2 text-center">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              isDragging ? "bg-cyan-500/20" : "bg-white/10"
            }`}
          >
            <Upload className={`w-6 h-6 ${isDragging ? "text-cyan-400" : "text-white/60"}`} />
          </div>
          <p className="text-sm text-white/80">
            Drag & drop files here, or <span className="text-cyan-400">browse</span>
          </p>
          <p className="text-xs text-white/40">Supports code files, JSON, Markdown, and more</p>
        </div>
      </div>

      <AnimatePresence>
        {uploadedFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2"
          >
            {uploadedFiles.map((file, index) => {
              const Icon = getFileIcon(file.type)
              return (
                <motion.div
                  key={`${file.name}-${index}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-lg"
                >
                  <Icon className="w-4 h-4 text-cyan-400" />
                  <span className="flex-1 text-sm text-white truncate">{file.name}</span>
                  <button onClick={() => removeFile(index)} className="p-1 hover:bg-white/10 rounded transition-colors">
                    <X className="w-4 h-4 text-white/60" />
                  </button>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
