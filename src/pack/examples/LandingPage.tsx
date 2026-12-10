// Reference: references/01-hero.jpg … 11-faq-cta-footer.jpg. One long landing.
import {
  ArrowRight,
  BarChart3,
  Boxes,
  Calendar,
  Cloud,
  Command,
  CreditCard,
  Database,
  Eye,
  FileText,
  Folder,
  Gauge,
  GitBranch,
  Globe,
  Hexagon,
  Layers,
  Mail,
  MessageSquare,
  PenTool,
  Plug,
  ShieldCheck,
  Sparkles,
  Table2,
  Users,
  Webhook,
  Zap,
} from "lucide-react";
import { Container } from "..";
import {
  Announcement,
  Btn,
  BrandStrip,
  CapabilitiesMock,
  Comparison,
  ComposerMock,
  CtaPanel,
  Faq,
  FeatureGrid,
  Footer,
  GlowCardGrid,
  Hero,
  Integrations,
  LogoGrid,
  PlatformPanel,
  Pricing,
  RunBoardMock,
  SectionHead,
  SiteNav,
  Stats,
  Steps,
  Testimonials,
} from "../components";

const LOGOS = [
  { name: "Northwind", icon: Hexagon },
  { name: "Lumen Labs", icon: Sparkles },
  { name: "Aelix", icon: Cloud },
  { name: "Orbits", icon: Globe },
  { name: "Kestrel", icon: Command },
  { name: "Tidepool", icon: Layers },
  { name: "Meridian", icon: Boxes },
  { name: "Halcyon", icon: Zap },
];

const TOOLS = [
  { name: "Channels", icon: MessageSquare },
  { name: "Warehouse", icon: Database },
  { name: "Inbox", icon: Mail },
  { name: "Calendar", icon: Calendar },
  { name: "Docs", icon: FileText },
  { name: "Billing", icon: CreditCard },
  { name: "CRM", icon: Users },
  { name: "Tables", icon: Table2 },
  { name: "Storage", icon: Cloud },
  { name: "Repos", icon: GitBranch },
  { name: "Files", icon: Folder },
  { name: "Design", icon: PenTool },
  { name: "Analytics", icon: BarChart3 },
  { name: "Web", icon: Globe },
  { name: "Webhooks", icon: Webhook },
];

export default function LandingPage() {
  return (
    <main id="top" className="overflow-x-clip bg-void">
      <SiteNav
        links={[
          { label: "Features", href: "#features" },
          { label: "Use cases", href: "#platform" },
          { label: "Pricing", href: "#pricing" },
          { label: "FAQ", href: "#faq" },
        ]}
      />

      <Hero
        announcement={<Announcement>Agent Workforce is now available</Announcement>}
        title={
          <>
            Your AI workforce,
            <br />
            built in minutes.
          </>
        }
        lead="An all-in-one platform to build AI agents and run your operations on autopilot."
        actions={
          <>
            <Btn size="lg">Try Veyra Free</Btn>
            <Btn size="lg" variant="outline">
              Learn more
            </Btn>
          </>
        }
      />

      <LogoGrid logos={LOGOS} note="Powering ambitious teams at modern startups" />

      <section className="pt-[var(--section-y)]">
        <Container>
          <SectionHead
            label="What we do"
            lines={["Three ways Veyra", "runs your busywork."]}
            className="mb-14 md:mb-20"
          />
          <GlowCardGrid
            items={[
              {
                title: "Build agents in minutes",
                body: "Describe what you need in plain language. Veyra builds the AI agent that does it — no code required.",
                art: <ComposerMock />,
                x: 54,
              },
              {
                title: "Connect every tool",
                body: "Slack, Notion, your CRM. Veyra plugs into your stack and works where your team already lives.",
                art: <CapabilitiesMock />,
                x: 64,
              },
              {
                title: "Run on autopilot",
                body: "Set the triggers and walk away. Your agent ships work on schedule, without supervision.",
                art: <RunBoardMock />,
                x: 46,
              },
            ]}
          />
        </Container>
      </section>

      <section id="platform" className="pt-[var(--section-y)]">
        <Container>
          <SectionHead
            label="One platform"
            lines={["One platform.", "Every team it touches."]}
            className="mb-16 md:mb-20"
          />
          <PlatformPanel
            items={[
              {
                icon: BarChart3,
                title: "RevOps leaders",
                body: "Your reports, updates, and alerts. Veyra keeps leads moving, surfaces blockers automatically — and hits every SLA without a project manager.",
              },
              {
                icon: Gauge,
                title: "Sales prospecting",
                body: "Reps get researched accounts and drafted outreach the moment a lead lands. Every touch is logged back to the CRM.",
              },
              {
                icon: MessageSquare,
                title: "Ticket triage",
                body: "Requests are classified, routed, and answered from your knowledge base — with a human approval step where it matters.",
              },
              {
                icon: Eye,
                title: "Live reporting",
                body: "Ask for a number in Slack and get it back in seconds. Veyra reads your warehouse and cites the query it ran.",
              },
            ]}
          />
        </Container>
      </section>

      <section className="pt-[var(--section-y)]">
        <Container>
          <SectionHead
            label="How it works"
            lines={["From idea to", "autopilot in minutes."]}
            center
            className="mb-12 md:mb-16"
          />
          <Steps
            steps={[
              {
                label: "Step 01",
                title: "Describe the task.",
                body: "Tell Veyra what success looks like in plain language. No workflows, no code, no setup.",
              },
              {
                label: "Step 02",
                title: "Connect your tools.",
                body: "Link the apps your agent needs. Access is scoped, logged, and revocable at any time.",
              },
              {
                label: "Step 03",
                title: "Let it run.",
                body: "Run on a schedule, a trigger, or on demand. Veyra handles the rest.",
              },
            ]}
          />
        </Container>
      </section>

      <section id="features" className="pt-[var(--section-y)]">
        <Container>
          <SectionHead
            label="Built for scale"
            lines={["Everything your team", "needs to automate."]}
            className="mb-14 md:mb-20"
          />
          <FeatureGrid
            features={[
              {
                icon: Zap,
                title: "No-code builder",
                body: "Launch agents in minutes, not quarters. Describe the outcome; Veyra assembles the agent.",
              },
              {
                icon: Gauge,
                title: "Runs 24/7",
                body: "Background agents pick up work the moment it lands. No queues, no downtime.",
              },
              {
                icon: Plug,
                title: "Connects everything",
                body: "200+ integrations out of the box, plus a typed API for anything custom.",
              },
              {
                icon: Users,
                title: "Shared workspaces",
                body: "Draft, review, and ship agents together. Roles and permissions built in.",
              },
              {
                icon: Eye,
                title: "Full visibility",
                body: "Every run is traced, logged, and replayable. See exactly what happened and why.",
              },
              {
                icon: ShieldCheck,
                title: "Enterprise-grade security",
                body: "SOC 2 controls, scoped access, and encryption at rest and in transit.",
              },
            ]}
            tall={{
              title: (
                <>
                  Your whole team.
                  <br />
                  One platform.
                </>
              ),
              cta: "Get started free",
            }}
          />
        </Container>
      </section>

      <section className="pt-[var(--section-y)]">
        <Container>
          <SectionHead
            label="Why Veyra"
            lines={["Everything else falls short.", "Here’s why teams choose us."]}
            center
            className="mb-11 md:mb-14"
          />
          <Comparison
            others={[
              "Siloed tools and brittle scripts",
              "Manual handoffs slow every launch",
              "No visibility into failed runs",
              "Agents that can’t touch real systems",
              "Built for demos, not production",
              "Security reviews after launch",
            ]}
            ours={[
              "Everything your team needs in one place",
              "AI agents that take real actions",
              "Full traceability out of the box",
              "Scoped access to your systems",
              "Built for scale from day one",
              "Enterprise-grade from your first run",
            ]}
          />
        </Container>
      </section>

      <section className="pt-[var(--section-y)]">
        <Container>
          <SectionHead
            label="Customer stories"
            lines={["Less busywork,", "more breathing room."]}
            aside={
              <Btn variant="outline" size="sm" icon={<ArrowRight className="size-3" />}>
                Read stories
              </Btn>
            }
            className="mb-12 md:mb-14"
          />
          <Testimonials
            items={[
              {
                brand: "Northwind",
                icon: Hexagon,
                quote:
                  "Veyra replaced 19 hours of weekly manual reporting. The team never looked back — Monday reviews are finally about strategy.",
                name: "Adaeze Okafor",
                role: "Ops lead, Northwind",
                initials: "AO",
              },
              {
                brand: "Aurelia",
                icon: Sparkles,
                quote:
                  "We shipped our first agent before lunch. Six months later it has handled 40,000 runs without a single handoff.",
                name: "Tomas Reyes",
                role: "Co-founder, Aurelia",
                initials: "TR",
              },
              {
                brand: "Palladium",
                icon: Layers,
                quote:
                  "The first automation tool our security team approved without a six-week review. That alone paid for the year.",
                name: "Sarah Lindqvist",
                role: "Head of automation, Palladium",
                initials: "SL",
              },
            ]}
          />
          <Stats
            items={[
              { value: "2.4M+", label: "Tasks automated" },
              { value: "18hrs", label: "Saved per team, weekly" },
              { value: "99.9%", label: "Uptime" },
            ]}
          />
        </Container>
      </section>

      <section className="pt-[var(--section-y)]">
        <Container>
          <Integrations
            tools={TOOLS}
            title={["Works with the tools", "you already use."]}
            lead="Connect your stack in one click, from email to warehouse. If it has an API, your agents can use it."
            cta="Browse integrations"
          />
        </Container>
      </section>

      <section id="pricing" className="pt-[var(--section-y)]">
        <Container>
          <SectionHead
            label="Pricing"
            lines={["Start free,", "scale when ready."]}
            center
            className="mb-10"
          />
          <Pricing
            plans={[
              {
                name: "Starter",
                price: 0,
                yearly: 0,
                blurb: "For individuals exploring what automation can do.",
                cta: "Get started",
                features: [
                  "3 active agents",
                  "500 runs per month",
                  "Core integrations",
                  "Run history",
                  "Email support",
                ],
              },
              {
                name: "Pro",
                price: 19,
                yearly: 15,
                blurb: "For operators who need serious coverage without extra headcount.",
                cta: "Get started",
                badge: "Popular",
                featured: true,
                features: [
                  "Unlimited agents",
                  "10k runs per month",
                  "100+ integrations",
                  "Advanced logs & tracing",
                  "Priority support",
                ],
              },
              {
                name: "Teams",
                price: 29,
                yearly: 23,
                blurb: "For growing teams who need one system of record.",
                cta: "Get started",
                features: [
                  "Everything in Pro",
                  "Up to 25 members",
                  "Shared workspaces",
                  "Role-based access",
                  "Dedicated support",
                ],
              },
            ]}
            footnote={<BrandStrip logos={LOGOS.slice(0, 5)} />}
          />
        </Container>
      </section>

      <section id="faq" className="pt-[var(--section-y)]">
        <Container>
          <SectionHead
            label="FAQ"
            lines={["You have questions.", "We have answers."]}
            className="mb-14 md:mb-20"
          />
          <Faq
            items={[
              {
                q: "How is Veyra different from a general AI tool?",
                a: "Veyra doesn’t just answer questions — it takes action in the tools your team already uses. Every agent has scoped access, a clear owner, and a full run history you can audit.",
              },
              {
                q: "Will it actually adapt to how we work?",
                a: "Yes. Start from a template or describe your own workflow in plain language. Veyra learns your tools, terminology, and approval steps, then runs the work the way your team already does it.",
              },
              {
                q: "How much can my team automate?",
                a: "Most teams start with reporting, lead routing, and ticket triage, then expand to onboarding and finance ops. You decide which agents run alone and which pause for a human approval.",
              },
              {
                q: "What kind of workflows does Veyra support?",
                a: "Anything with an API: email, chat, CRM, spreadsheets, warehouses, and your internal services. Agents can read, write, schedule, and escalate across all of them.",
              },
              {
                q: "Can I cancel anytime?",
                a: "Yes. Plans are month to month, and you can downgrade or cancel from settings at any time. Your agents keep running until the end of the paid period.",
              },
              {
                q: "Is my data private?",
                a: "Your data is never used to train shared models. Access is scoped per integration, encrypted in transit and at rest, and every action is logged. SOC 2 controls are available on every paid plan.",
              },
            ]}
          />
        </Container>
      </section>

      <section className="pt-[var(--section-y)]">
        <Container>
          <CtaPanel
            title={["The work doesn’t stop.", "Neither does Veyra."]}
            lead="Start automating your operations today — your first agent is live in minutes. No code required."
            cta="Get started free"
          />
        </Container>
      </section>

      <Footer
        tagline="The AI platform that automates your busywork — so your team can focus on what matters."
        note="© 2026 Veyra Labs, Inc. All rights reserved."
        columns={[
          { title: "Navigation", links: ["Features", "Use cases", "Pricing", "FAQ"] },
          { title: "Information", links: ["Contact", "Privacy Policy", "Terms of Service", "404"] },
          { title: "Social", links: ["X (Twitter)", "LinkedIn", "Instagram"] },
        ]}
      />
    </main>
  );
}
