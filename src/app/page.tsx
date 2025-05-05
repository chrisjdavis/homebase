import { Metadata } from 'next'
import Hero from '@/components/landing/Hero'
import Features from '@/components/landing/Features'
import Testimonials from '@/components/landing/Testimonials'
import HowItWorks from '@/components/landing/HowItWorks'
import Pricing from '@/components/landing/Pricing'
import Header from '@/components/landing/Header'
import Footer from '@/components/landing/Footer'

export const metadata: Metadata = {
  title: 'Home Base - Project Management for Freelancers and Teams',
  description: 'All-in-one project management built for freelancers and small teams—track work, get paid, and stay in sync.',
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="flex flex-col items-center">
        <Hero />
        <Features />
        <Testimonials />
        <HowItWorks />
        <Pricing />
      </main>
      <Footer />
    </div>
  )
}
