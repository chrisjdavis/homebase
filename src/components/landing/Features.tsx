import {
  Wrench,
  MessageSquare,
  CreditCard,
  Mail,
  Github,
  LayoutDashboard,
} from 'lucide-react'

const features = [
  {
    icon: Wrench,
    title: 'Issue Tracking',
    description: 'Simple task creation with @mentions and status tracking',
  },
  {
    icon: MessageSquare,
    title: 'Smart Conversations',
    description: 'Keep work flowing with threaded comments and notifications',
  },
  {
    icon: CreditCard,
    title: 'Invoicing & Stripe Payments',
    description: 'Connect your Stripe and bill clients directly',
  },
  {
    icon: Mail,
    title: 'End-of-Day Reports',
    description: 'Auto-generated summaries sent to clients',
  },
  {
    icon: Github,
    title: 'GitHub Integration',
    description: 'View commit history inside each project',
  },
  {
    icon: LayoutDashboard,
    title: 'Business Overview Dashboard',
    description: 'Know where everything stands at a glance',
  },
]

const Features = () => {
  return (
    <section id="features" className="container py-20 md:py-32">
      <div className="mx-auto flex max-w-[980px] flex-col items-center gap-8 text-center">
        <h2 className="text-3xl font-bold leading-tight tracking-tighter md:text-4xl">
          Everything you need to run your business
        </h2>
        <p className="max-w-[750px] text-lg text-muted-foreground">
          Powerful features to help you manage projects, communicate with clients, and get paid faster.
        </p>
      </div>

      <div className="mx-auto mt-16 grid max-w-[1200px] gap-8 md:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, index) => (
          <div
            key={index}
            className="group relative rounded-lg border bg-background p-8 transition-shadow hover:shadow-lg"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 transition-colors group-hover:bg-primary/20">
              <feature.icon className="h-6 w-6 text-primary" />
            </div>
            <h3 className="mt-4 text-xl font-semibold">{feature.title}</h3>
            <p className="mt-2 text-muted-foreground">{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Features 