import Link from 'next/link'
import { Bot, Zap, Globe, Shield } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bot className="w-8 h-8 text-primary-600" />
            <span className="text-2xl font-bold text-gray-800">AI SaaS Platform</span>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/auth/signin" className="text-gray-700 hover:text-gray-900">
              Sign In
            </Link>
            <Link
              href="/auth/signup"
              className="btn btn-primary"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-20">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Build AI Products
            <br />
            <span className="text-primary-600">Without Infrastructure</span>
          </h1>
          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
            Create, deploy, and manage AI-powered applications with ease. 
            No DevOps knowledge required.
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/auth/signup" className="btn btn-primary text-lg px-8 py-3">
              Start Building Free
            </Link>
            <Link href="#features" className="btn btn-secondary text-lg px-8 py-3">
              Learn More
            </Link>
          </div>
        </div>

        <div id="features" className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mt-24">
          <FeatureCard
            icon={<Zap className="w-12 h-12 text-primary-600" />}
            title="Quick Setup"
            description="Launch AI products in minutes with pre-built templates"
          />
          <FeatureCard
            icon={<Bot className="w-12 h-12 text-primary-600" />}
            title="Multiple AI Models"
            description="Support for OpenAI, Anthropic, and local models"
          />
          <FeatureCard
            icon={<Globe className="w-12 h-12 text-primary-600" />}
            title="Easy Deployment"
            description="One-click deployment with embeddable widgets"
          />
          <FeatureCard
            icon={<Shield className="w-12 h-12 text-primary-600" />}
            title="Secure & Scalable"
            description="Enterprise-grade security with automatic scaling"
          />
        </div>

        <div className="mt-24 grid md:grid-cols-3 gap-8">
          <PricingCard
            plan="Free"
            price="$0"
            features={[
              '100 API calls/month',
              '1 project',
              'Basic templates',
              'Community support',
            ]}
          />
          <PricingCard
            plan="Starter"
            price="$29"
            features={[
              '10,000 API calls/month',
              '5 projects',
              'All templates',
              'Email support',
              'Custom branding',
            ]}
            highlighted
          />
          <PricingCard
            plan="Pro"
            price="$99"
            features={[
              '100,000 API calls/month',
              '20 projects',
              'All features',
              'Priority support',
              'Advanced analytics',
              'Team collaboration',
            ]}
          />
        </div>
      </main>

      <footer className="container mx-auto px-6 py-12 mt-24 border-t border-gray-200">
        <div className="text-center text-gray-600">
          <p>&copy; 2024 AI SaaS Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="card text-center">
      <div className="flex justify-center mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  )
}

function PricingCard({
  plan,
  price,
  features,
  highlighted = false,
}: {
  plan: string
  price: string
  features: string[]
  highlighted?: boolean
}) {
  return (
    <div
      className={`card ${
        highlighted ? 'ring-2 ring-primary-600 shadow-xl' : ''
      }`}
    >
      {highlighted && (
        <div className="text-center mb-4">
          <span className="inline-block bg-primary-600 text-white text-sm px-3 py-1 rounded-full">
            Most Popular
          </span>
        </div>
      )}
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold mb-2">{plan}</h3>
        <div className="text-4xl font-bold text-primary-600">
          {price}
          <span className="text-lg text-gray-600">/mo</span>
        </div>
      </div>
      <ul className="space-y-3 mb-6">
        {features.map((feature, index) => (
          <li key={index} className="flex items-center">
            <span className="mr-2 text-primary-600">✓</span>
            {feature}
          </li>
        ))}
      </ul>
      <Link
        href="/auth/signup"
        className={`btn w-full text-center ${
          highlighted ? 'btn-primary' : 'btn-secondary'
        }`}
      >
        Get Started
      </Link>
    </div>
  )
}
