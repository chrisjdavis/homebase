import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'

const plans = [
  {
    name: 'Freelancer',
    price: '$19',
    description: 'Perfect for independent professionals',
    features: [
      'Unlimited projects',
      'Client portal access',
      'Basic reporting',
      'Task management',
      'Email notifications',
      'Basic integrations',
    ],
  },
  {
    name: 'Team',
    price: '$49',
    description: 'Built for growing teams',
    features: [
      'Everything in Freelancer, plus:',
      'Team collaboration tools',
      'Advanced reporting',
      'Custom workflows',
      'Priority support',
      'Advanced integrations',
    ],
  },
]

const Pricing = () => {
  return (
    <section id="pricing" className="container py-20 md:py-32">
      <div className="mx-auto flex max-w-[980px] flex-col items-center gap-8 text-center">
        <h2 className="text-3xl font-bold leading-tight tracking-tighter md:text-4xl">
          Simple, transparent pricing
        </h2>
        <p className="max-w-[750px] text-lg text-muted-foreground">
          Choose the plan that works best for you
        </p>
      </div>

      <div className="mx-auto mt-16 grid max-w-[1200px] gap-8 md:grid-cols-2">
        {plans.map((plan) => (
          <Card key={plan.name} className="flex flex-col">
            <CardHeader>
              <CardTitle className="text-2xl font-bold">
                {plan.name}
                <div className="mt-4">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
              </CardTitle>
              <p className="text-muted-foreground">{plan.description}</p>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col">
              <ul className="mb-8 space-y-4 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center">
                    <Check className="mr-2 h-4 w-4 text-primary" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link href="/auth/register">
                <Button className="w-full" variant={plan.name === 'Team' ? 'default' : 'outline'}>
                  Get started with {plan.name}
                </Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}

export default Pricing 