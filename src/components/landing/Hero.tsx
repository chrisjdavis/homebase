import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'

const Hero = () => {
  return (
    <section className="container relative py-20 md:py-32">
      <div className="mx-auto flex max-w-[980px] flex-col items-center gap-8 text-center">
        <h1 className="text-3xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1]">
          Your Business.{' '}
          <span className="bg-gradient-to-r from-primary to-primary/50 bg-clip-text text-transparent">
            Streamlined.
          </span>
        </h1>
        
        <p className="max-w-[750px] text-lg text-muted-foreground sm:text-xl">
          All-in-one project management built for freelancers and small teams—track work, 
          get paid, and stay in sync.
        </p>

        <div className="flex flex-col gap-4 sm:flex-row">
          <Link href="/auth/register">
            <Button size="lg" className="group">
              Start Free Trial
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
          <Button variant="outline" size="lg">
            Schedule Demo
          </Button>
        </div>

        <div className="relative mt-8 w-full max-w-[1200px] overflow-hidden rounded-lg border bg-muted/50 shadow-2xl">
          <div className="aspect-[16/9] bg-gradient-to-br from-background to-muted">
            {/* Placeholder for dashboard mockup */}
            <div className="absolute inset-0 bg-grid-white/10" />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero 