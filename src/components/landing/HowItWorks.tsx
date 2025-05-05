import { Check, FileText, BarChart3 } from 'lucide-react'

const steps = [
  {
    icon: FileText,
    title: 'Create a project',
    description: 'Set up your project in minutes with our intuitive interface.',
  },
  {
    icon: Check,
    title: 'Track progress',
    description: 'Monitor tasks, deadlines, and team activity in real-time.',
  },
  {
    icon: BarChart3,
    title: 'Get paid',
    description: 'Generate invoices and receive payments through Stripe.',
  },
]

const HowItWorks = () => {
  return (
    <section className="container py-20 md:py-32">
      <div className="mx-auto flex max-w-[980px] flex-col items-center gap-8 text-center">
        <h2 className="text-3xl font-bold leading-tight tracking-tighter md:text-4xl">
          How it works
        </h2>
        <p className="max-w-[750px] text-lg text-muted-foreground">
          Get started in three simple steps
        </p>
      </div>

      <div className="mx-auto mt-16 grid max-w-[1200px] gap-8 md:grid-cols-3">
        {steps.map((step, index) => (
          <div
            key={index}
            className="flex flex-col items-center text-center"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <step.icon className="h-8 w-8 text-primary" />
            </div>
            <div className="mt-4 flex items-center gap-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                {index + 1}
              </div>
              <h3 className="text-xl font-semibold">{step.title}</h3>
            </div>
            <p className="mt-2 text-muted-foreground">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default HowItWorks 