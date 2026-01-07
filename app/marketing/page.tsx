"use client"

import { useState } from "react"
import MainLayout from "@/components/layout/main-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { TrendingUp, Zap, FileText, ImageIcon, Video, Search, Loader2 } from "lucide-react"
import { toast } from "sonner"

interface GeneratedContent {
  type: string
  content: string
  timestamp: Date
}

export default function MarketingPage() {
  const [productUrl, setProductUrl] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent[]>([])
  const [isGenerating, setIsGenerating] = useState<string | null>(null)

  const handleAnalyzeUrl = async () => {
    if (!productUrl.trim()) {
      toast.error("Please enter a product URL")
      return
    }

    setIsAnalyzing(true)
    toast.info("Analyzing product...")

    setTimeout(() => {
      setIsAnalyzing(false)
      toast.success("Product analyzed successfully!")
    }, 2000)
  }

  const handleGenerate = async (type: string) => {
    setIsGenerating(type)
    toast.info(`Generating ${type}...`)

    setTimeout(() => {
      const content = `Generated ${type} content for your product. This would contain the actual AI-generated content based on your product analysis.`

      setGeneratedContent((prev) => [
        {
          type,
          content,
          timestamp: new Date(),
        },
        ...prev,
      ])

      setIsGenerating(null)
      toast.success(`${type} generated successfully!`)
    }, 3000)
  }

  const contentTypes = [
    { id: "tiktok", label: "TikTok Script", icon: Video, color: "from-pink-500 to-red-500" },
    { id: "description", label: "Product Description", icon: FileText, color: "from-blue-500 to-purple-500" },
    { id: "seo", label: "SEO Blog", icon: Search, color: "from-green-500 to-blue-500" },
    { id: "ad", label: "Ad Copy", icon: Zap, color: "from-yellow-500 to-orange-500" },
    { id: "image", label: "Product Images", icon: ImageIcon, color: "from-purple-500 to-pink-500" },
  ]

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold gradient-text mb-2">AI Marketing Suite</h1>
          <p className="text-gray-400">Transform your product into compelling marketing content</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Input Panel */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Product Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Product URL</label>
                  <Input
                    placeholder="https://yourstore.com/product"
                    value={productUrl}
                    onChange={(e) => setProductUrl(e.target.value)}
                  />
                </div>

                <Button
                  onClick={handleAnalyzeUrl}
                  disabled={isAnalyzing || !productUrl.trim()}
                  className="w-full neon-glow"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Analyze Product
                    </>
                  )}
                </Button>

                <div className="text-xs text-gray-500 p-3 bg-gray-800/30 rounded-lg">
                  <p className="font-medium mb-1">We'll extract:</p>
                  <ul className="space-y-1">
                    <li>• Product features</li>
                    <li>• Target audience</li>
                    <li>• Key benefits</li>
                    <li>• Pricing info</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Generation Buttons */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Generate Content</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {contentTypes.map((type) => {
                  const Icon = type.icon
                  return (
                    <Button
                      key={type.id}
                      onClick={() => handleGenerate(type.label)}
                      disabled={isGenerating === type.label}
                      variant="outline"
                      className="w-full justify-start"
                    >
                      {isGenerating === type.label ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Icon className="w-4 h-4 mr-2" />
                      )}
                      {type.label}
                    </Button>
                  )
                })}
              </CardContent>
            </Card>
          </div>

          {/* Generated Content */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Generated Content</CardTitle>
              </CardHeader>
              <CardContent>
                {generatedContent.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Your generated marketing content will appear here</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {generatedContent.map((item, index) => (
                      <div key={index} className="p-4 bg-gray-800/30 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-medium text-purple-400">{item.type}</span>
                          <span className="text-xs text-gray-500">{item.timestamp.toLocaleTimeString()}</span>
                        </div>
                        <p className="text-gray-300 text-sm leading-relaxed">{item.content}</p>
                        <div className="flex gap-2 mt-3">
                          <Button size="sm" variant="outline">
                            Copy
                          </Button>
                          <Button size="sm" variant="outline">
                            Edit
                          </Button>
                          <Button size="sm" variant="outline">
                            Export
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Generate Campaign CTA */}
        <Card className="bg-gradient-to-r from-purple-900/20 to-blue-900/20 border-purple-500/30">
          <CardContent className="text-center py-8">
            <h3 className="text-2xl font-bold mb-2">Ready to Launch?</h3>
            <p className="text-gray-400 mb-6">Generate a complete marketing campaign with all content types</p>
            <Button size="lg" variant="gold" className="px-8">
              <Zap className="w-5 h-5 mr-2" />
              Generate Complete Campaign
            </Button>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
