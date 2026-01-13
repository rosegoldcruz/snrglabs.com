"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check } from "lucide-react"

const tiers = [
  {
    name: "Starter",
    badge: "Private Beta",
    description: "For small teams exploring AI-native operations",
    cta: "Request Access",
    href: "mailto:sales@snrglabs.com?subject=AEON%20Starter%20Access%20Request",
    features: [
      "Up to 3 seats",
      "Hosted deployment (single region)",
      "Core orchestration engine",
      "Email support",
    ],
    highlighted: false,
  },
  {
    name: "Professional",
    badge: "Early Access",
    description: "For growing teams that need multi-model orchestration at scale",
    cta: "Contact Sales",
    href: "mailto:sales@snrglabs.com?subject=AEON%20Professional%20Inquiry",
    features: [
      "Up to 25 seats",
      "Multi-region deployment",
      "Advanced agent workflows",
      "Priority support and onboarding",
      "Role-based access control",
    ],
    highlighted: true,
  },
  {
    name: "Enterprise",
    badge: "Coming Soon",
    description: "For organizations requiring dedicated infrastructure and compliance",
    cta: "Join Waitlist",
    href: "mailto:sales@snrglabs.com?subject=AEON%20Enterprise%20Waitlist",
    features: [
      "Unlimited seats",
      "Dedicated or self-hosted deployment",
      "Custom SLAs and compliance (SOC 2, HIPAA)",
      "Dedicated account management",
      "SSO / SAML integration",
    ],
    highlighted: false,
  },
]

export default function PricingPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      {/* Header */}
      <div className="text-center mb-16">
        <h1 className="text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-cyan-300 to-white mb-6">
          Pricing
        </h1>
        <p className="text-xl text-neutral-400 max-w-3xl mx-auto font-light mb-4">
          AEON by SNRG Labs
        </p>
        <p className="text-lg text-neutral-500 max-w-2xl mx-auto">
          Simple, transparent pricing for AI orchestration. Choose the plan that fits your team.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {tiers.map((tier) => (
          <Card
            key={tier.name}
            className={`relative bg-white/5 border backdrop-blur-xl rounded-3xl overflow-hidden flex flex-col ${
              tier.highlighted
                ? "border-cyan-400/50 ring-1 ring-cyan-400/20"
                : "border-white/10"
            }`}
          >
            {tier.highlighted && (
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 to-cyan-300" />
            )}
            <CardHeader className="text-center pt-8 pb-4">
              <div className="flex items-center justify-center gap-3 mb-2">
                <CardTitle className="text-2xl font-bold">{tier.name}</CardTitle>
                <Badge className="bg-white/5 text-neutral-300 border border-white/10">
                  {tier.badge}
                </Badge>
              </div>
              <CardDescription className="text-neutral-400 min-h-[48px]">
                {tier.description}
              </CardDescription>
            </CardHeader>

            <CardContent className="px-6 pb-8 flex-1 flex flex-col">
              <ul className="space-y-3 flex-1">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <div className="mt-0.5 h-5 w-5 rounded-full bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
                      <Check className="h-3 w-3 text-cyan-300" />
                    </div>
                    <span className="text-neutral-300 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <Button
                  asChild
                  className={`w-full py-5 text-base font-semibold rounded-2xl ${
                    tier.highlighted
                      ? "bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-black"
                      : ""
                  }`}
                  variant={tier.highlighted ? "default" : "outline"}
                >
                  <a href={tier.href}>{tier.cta}</a>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* FAQ/Note Section */}
      <div className="mt-20 max-w-3xl mx-auto text-center">
        <p className="text-neutral-500 text-sm">
          All plans include access to the AEON orchestration platform. Pricing details are shared during onboarding based on your specific requirements.
        </p>
      </div>
    </div>
  )
}
