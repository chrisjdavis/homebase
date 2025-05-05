import Link from 'next/link'
import { Button } from '@/components/ui/button'

const Header = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-xl font-bold">Home Base</span>
          </Link>
          
          <nav className="hidden md:flex gap-6">
            <Link href="#features" className="text-sm font-medium text-muted-foreground hover:text-primary">
              Features
            </Link>
            <Link href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-primary">
              Pricing
            </Link>
            <Link href="#freelancers" className="text-sm font-medium text-muted-foreground hover:text-primary">
              For Freelancers
            </Link>
            <Link href="#teams" className="text-sm font-medium text-muted-foreground hover:text-primary">
              For Teams
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/auth/login">
            <Button variant="ghost" className="text-sm">
              Login
            </Button>
          </Link>
          <Link href="/auth/register">
            <Button className="text-sm">
              Sign Up
            </Button>
          </Link>
        </div>
      </div>
    </header>
  )
}

export default Header 