"use client"

import { useState } from "react"
import MainLayout from "@/components/layout/main-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Upload, Mic, Music, Play, Download, Loader2 } from "lucide-react"
import { toast } from "sonner"

export default function AudioPage() {
  const [voiceText, setVoiceText] = useState("")
  const [musicPrompt, setMusicPrompt] = useState("")
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false)
  const [isGeneratingMusic, setIsGeneratingMusic] = useState(false)
  const [generatedVoice, setGeneratedVoice] = useState<string | null>(null)
  const [generatedMusic, setGeneratedMusic] = useState<string | null>(null)

  const handleUploadVoice = () => {
    toast.info("Voice upload functionality would be implemented here")
  }

  const handleGenerateVoice = async () => {
    if (!voiceText.trim()) {
      toast.error("Please enter text to synthesize")
      return
    }

    setIsGeneratingVoice(true)
    toast.info("Generating voice...")

    setTimeout(() => {
      setGeneratedVoice("/placeholder-audio.mp3")
      setIsGeneratingVoice(false)
      toast.success("Voice generated successfully!")
    }, 3000)
  }

  const handleGenerateMusic = async () => {
    if (!musicPrompt.trim()) {
      toast.error("Please enter a music prompt")
      return
    }

    setIsGeneratingMusic(true)
    toast.info("Generating music loop...")

    setTimeout(() => {
      setGeneratedMusic("/placeholder-music.mp3")
      setIsGeneratingMusic(false)
      toast.success("Music loop generated successfully!")
    }, 4000)
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Audio Studio</h1>
          <p className="text-gray-400 mt-1">Generate voice and music with AI</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Voice Generation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mic className="w-5 h-5" />
                Voice Synthesis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button onClick={handleUploadVoice} variant="outline" className="w-full">
                <Upload className="w-4 h-4 mr-2" />
                Upload Voice Sample
              </Button>

              <div>
                <label className="block text-sm font-medium mb-2">Text to Synthesize</label>
                <Textarea
                  placeholder="Enter the text you want to convert to speech..."
                  value={voiceText}
                  onChange={(e) => setVoiceText(e.target.value)}
                  rows={4}
                />
              </div>

              <Button
                onClick={handleGenerateVoice}
                disabled={isGeneratingVoice || !voiceText.trim()}
                className="w-full neon-glow"
              >
                {isGeneratingVoice ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating Voice...
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 mr-2" />
                    Generate Voice
                  </>
                )}
              </Button>

              {generatedVoice && (
                <div className="p-4 bg-gray-800/30 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium">Generated Voice</span>
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost">
                        <Play className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-gray-700 rounded-full">
                    <div className="w-1/3 h-2 bg-purple-500 rounded-full"></div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Music Generation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Music className="w-5 h-5" />
                Music Generation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Music Style</label>
                <Input
                  placeholder="e.g., Lo-fi hip hop, Epic orchestral, Ambient electronic..."
                  value={musicPrompt}
                  onChange={(e) => setMusicPrompt(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-2">Duration</label>
                  <select className="w-full h-10 rounded-lg border border-gray-700 bg-gray-900/50 px-3 text-sm">
                    <option>30 seconds</option>
                    <option>1 minute</option>
                    <option>2 minutes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Tempo</label>
                  <select className="w-full h-10 rounded-lg border border-gray-700 bg-gray-900/50 px-3 text-sm">
                    <option>Slow</option>
                    <option>Medium</option>
                    <option>Fast</option>
                  </select>
                </div>
              </div>

              <Button
                onClick={handleGenerateMusic}
                disabled={isGeneratingMusic || !musicPrompt.trim()}
                variant="gold"
                className="w-full"
              >
                {isGeneratingMusic ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating Music...
                  </>
                ) : (
                  <>
                    <Music className="w-4 h-4 mr-2" />
                    Generate Music Loop
                  </>
                )}
              </Button>

              {generatedMusic && (
                <div className="p-4 bg-gray-800/30 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium">Generated Music</span>
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost">
                        <Play className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-gray-700 rounded-full">
                    <div className="w-2/3 h-2 bg-yellow-500 rounded-full"></div>
                  </div>
                </div>
              )}

              <div className="text-xs text-gray-500 p-3 bg-gray-800/30 rounded-lg">
                <p className="font-medium mb-1">Popular Styles:</p>
                <div className="flex flex-wrap gap-1">
                  {["Lo-fi", "Cinematic", "Electronic", "Jazz", "Rock"].map((style) => (
                    <button
                      key={style}
                      onClick={() => setMusicPrompt(style)}
                      className="px-2 py-1 bg-gray-700 rounded text-xs hover:bg-gray-600 transition-colors"
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  )
}
