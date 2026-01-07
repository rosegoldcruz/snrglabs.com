"use client"

import { useState } from "react"
import MainLayout from "@/components/layout/main-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Upload, Sparkles, Download, Loader2 } from "lucide-react"
import { toast } from "sonner"

interface GeneratedImage {
  id: string
  url: string
  prompt: string
  timestamp: Date
}

export default function ImagePage() {
  const [prompt, setPrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [images, setImages] = useState<GeneratedImage[]>([])

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt")
      return
    }

    setIsGenerating(true)
    toast.info("Generating image...")

    // Simulate API call
    setTimeout(() => {
      const newImage: GeneratedImage = {
        id: Date.now().toString(),
        url: `/placeholder.svg?height=512&width=512&text=${encodeURIComponent(prompt)}`,
        prompt,
        timestamp: new Date(),
      }

      setImages((prev) => [newImage, ...prev])
      setIsGenerating(false)
      toast.success("Image generated successfully!")
    }, 3000)
  }

  const handleUpload = () => {
    toast.info("Upload functionality would be implemented here")
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Image Generation</h1>
          <p className="text-gray-400 mt-1">Create stunning images with AI</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Generation Panel */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Create Image</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Prompt</label>
                  <Textarea
                    placeholder="A futuristic cityscape at sunset with flying cars..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    rows={4}
                  />
                </div>

                <Button onClick={handleUpload} variant="outline" className="w-full">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Reference Image
                </Button>

                <Button onClick={handleGenerate} disabled={isGenerating || !prompt.trim()} className="w-full neon-glow">
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Image
                    </>
                  )}
                </Button>

                <div className="text-xs text-gray-500 p-3 bg-gray-800/30 rounded-lg">
                  <p className="font-medium mb-1">Tips:</p>
                  <ul className="space-y-1">
                    <li>• Be specific with details</li>
                    <li>• Include style keywords</li>
                    <li>• Mention lighting and mood</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Image Gallery */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Generated Images</CardTitle>
              </CardHeader>
              <CardContent>
                {images.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Your generated images will appear here</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {images.map((image) => (
                      <div key={image.id} className="group relative">
                        <div className="aspect-square bg-gray-800 rounded-lg overflow-hidden">
                          <img
                            src={image.url || "/placeholder.svg"}
                            alt={image.prompt}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg flex items-center justify-center">
                          <Button size="sm" variant="neon">
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </Button>
                        </div>
                        <div className="mt-2">
                          <p className="text-xs text-gray-400 line-clamp-2">{image.prompt}</p>
                          <p className="text-xs text-gray-500 mt-1">{image.timestamp.toLocaleTimeString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
