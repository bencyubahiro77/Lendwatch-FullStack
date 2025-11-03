import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Wallet, Users, TrendingUp, Shield, BarChart3, CheckCircle } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: Wallet,
      title: 'Track Loans Easily',
      description: 'Keep track of all your loans in one place. Monitor amounts, due dates, and repayment status effortlessly.',
    },
    {
      icon: Users,
      title: 'Manage Borrowers',
      description: 'Maintain a comprehensive database of borrowers with contact information and borrowing history.',
    },
    {
      icon: TrendingUp,
      title: 'AI-Powered Insights',
      description: 'Get intelligent recommendations on lending limits based on repayment behavior and history.',
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Your data is protected with industry-standard security. We use HttpOnly cookies for authentication.',
    },
    {
      icon: BarChart3,
      title: 'Analytics Dashboard',
      description: 'Visualize your lending portfolio with intuitive charts and detailed reports.',
    },
    {
      icon: CheckCircle,
      title: 'Status Tracking',
      description: 'Monitor loan statuses from pending to repaid, with automatic notifications for due dates.',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Wallet className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-primary">LendWatch</span>
          </div>
          <div className="flex space-x-4">
            <Button variant="ghost" onClick={() => navigate('/login')}>
              Login
            </Button>
            <Button onClick={() => navigate('/signup')}>
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
              Manage Your Loans
              <span className="text-primary"> With Confidence</span>
            </h1>
            <p className="text-xl text-gray-600">
              Track who owes you money, monitor repayments, and make smarter lending decisions with AI-powered insights.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" onClick={() => navigate('/signup')} className="text-lg">
                Start Free Trial
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate('/login')}>
                Sign In
              </Button>
            </div>
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-primary mr-2" />
                No credit card required
              </div>
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-primary mr-2" />
                Free forever
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-8 shadow-2xl">
              <div className="bg-white rounded-lg p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total Loans</span>
                  <span className="text-2xl font-bold text-primary">$45,230</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Active Loans</span>
                    <span className="font-semibold">12</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Repaid</span>
                    <span className="font-semibold">28</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Borrowers</span>
                    <span className="font-semibold">15</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything You Need to Manage Loans
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Powerful features to help you track, manage, and optimize your lending activities
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-2 hover:border-primary transition-colors">
                <CardHeader>
                  <feature.icon className="h-12 w-12 text-primary mb-4" />
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-700 py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Take Control of Your Loans?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of users who trust LendWatch to manage their lending activities
          </p>
          <Button 
            size="lg" 
            variant="secondary" 
            onClick={() => navigate('/signup')}
            className="text-lg"
          >
            Get Started For Free
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Wallet className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold text-white">LendWatch</span>
          </div>
          <p>&copy; 2025 LendWatch. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
