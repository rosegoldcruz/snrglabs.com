"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check } from "lucide-react"

export default function PricingPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      {/* Header */}
      <div className="text-center mb-16">
        <h1 className="text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-cyan-300 to-white mb-6">
          Pricing
        </h1>
        <p className="text-xl text-neutral-400 max-w-3xl mx-auto font-light mb-8">
          AEON is currently in private beta. We don’t publish public pricing yet — request access and we’ll share
          availability and pricing based on your team and workload.
        </p>

        <div className="flex items-center justify-center">
          <Badge className="bg-white/5 text-neutral-300 border border-white/10">MVP / Private Beta</Badge>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <Card className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl overflow-hidden">
          <CardHeader className="text-center pt-10">
            <div className="flex items-center justify-center gap-3 mb-2">
              <CardTitle className="text-3xl font-bold">Private beta access</CardTitle>
              <Badge className="bg-white/5 text-neutral-300 border border-white/10">Request</Badge>
            </div>
            <CardDescription className="text-neutral-400">
              We’ll confirm availability and share pricing after we understand your use case.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-8 pb-10">
            <div className="grid md:grid-cols-2 gap-10">
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">What we’ll ask for</h3>
                <ul className="space-y-3">
                  {[
                    "Team size and intended users",
                    "Deployment needs (cloud / regions)",
                    "Expected workload and scale",
                    "Security / compliance requirements (if any)",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <div className="mt-0.5 h-6 w-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
                        <Check className="h-3 w-3 text-cyan-300" />
                      </div>
                      <span className="text-neutral-300">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col justify-between gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">Get in touch</h3>
                  <p className="text-neutral-400">
                    Email us to request access or discuss pricing. We’ll respond with next steps.
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  <Button asChild className="w-full py-5 text-base font-semibold rounded-2xl">
                    <a href="mailto:hello@snrglabs.com?subject=AEON%20Access%20Request">Request Access</a>
                  </Button>
                  <Button asChild variant="outline" className="w-full py-5 text-base font-semibold rounded-2xl">
                    <a href="mailto:hello@snrglabs.com?subject=AEON%20Pricing%20Inquiry">Pricing Inquiry</a>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
