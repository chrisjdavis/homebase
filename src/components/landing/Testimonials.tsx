import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Freelance Designer',
    avatar: '/avatars/sarah.jpg',
    content: 'Home Base has transformed how I manage client projects. The automated reports and invoicing save me hours every week.',
  },
  {
    name: 'Marcus Rodriguez',
    role: 'Development Agency Owner',
    avatar: '/avatars/marcus.jpg',
    content: 'Finally, a project management tool that doesn&apos;t feel overwhelming. Perfect for our small team of developers.',
  },
  {
    name: 'Emily Thompson',
    role: 'Marketing Consultant',
    avatar: '/avatars/emily.jpg',
    content: 'The client communication features are game-changing. My clients love the transparency and I love the organization.',
  },
]

const Testimonials = () => {
  return (
    <section className="container py-20 md:py-32">
      <div className="mx-auto flex max-w-[980px] flex-col items-center gap-8 text-center">
        <h2 className="text-3xl font-bold leading-tight tracking-tighter md:text-4xl">
          Loved by freelancers and teams
        </h2>
        <p className="max-w-[750px] text-lg text-muted-foreground">
          Join thousands of professionals who've simplified their work with Home Base.
        </p>
      </div>

      <div className="mx-auto mt-16 grid max-w-[1200px] gap-8 md:grid-cols-2 lg:grid-cols-3">
        {testimonials.map((testimonial, index) => (
          <Card key={index} className="border bg-muted/50">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Avatar>
                  <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                  <AvatarFallback>{testimonial.name[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold">{testimonial.name}</h3>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
              <blockquote className="mt-4 text-muted-foreground">
                &ldquo;{testimonial.content}&rdquo;
              </blockquote>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}

export default Testimonials 