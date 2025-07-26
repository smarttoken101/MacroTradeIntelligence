import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ChartLine, 
  Bot, 
  Newspaper, 
  Shield, 
  Zap, 
  Globe,
  ArrowRight,
  CheckCircle,
  Users,
  TrendingUp
} from 'lucide-react';

export default function HomePage() {
  const [, navigate] = useLocation();
  const [isLoading, setIsLoading] = useState(false);

  const handleGetStarted = () => {
    setIsLoading(true);
    setTimeout(() => {
      navigate('/sign-in');
    }, 500);
  };

  const features = [
    {
      icon: <Bot className="h-8 w-8 text-blue-500" />,
      title: "Multi-Agent AI System",
      description: "Four specialized AI agents analyze market news from multiple perspectives for comprehensive insights."
    },
    {
      icon: <Newspaper className="h-8 w-8 text-green-500" />,
      title: "Real-Time News Integration",
      description: "Pulls live news from 8+ professional financial sources for up-to-date market analysis."
    },
    {
      icon: <Globe className="h-8 w-8 text-purple-500" />,
      title: "Multi-Asset Support",
      description: "Analyze forex pairs, commodities, cryptocurrencies, stocks, and market indices."
    },
    {
      icon: <Zap className="h-8 w-8 text-yellow-500" />,
      title: "Lightning Fast Analysis",
      description: "Get comprehensive market insights in under 60 seconds with our optimized AI workflow."
    },
    {
      icon: <Shield className="h-8 w-8 text-red-500" />,
      title: "Risk Assessment",
      description: "Identify potential risks and opportunities with our specialized risk manager agent."
    },
    {
      icon: <TrendingUp className="h-8 w-8 text-indigo-500" />,
      title: "Actionable Trading Recommendations",
      description: "Receive clear, actionable trading recommendations based on comprehensive AI analysis."
    }
  ];

  const assetTypes = [
    { name: "Forex Pairs", examples: "EUR/USD, GBP/USD, USD/JPY" },
    { name: "Commodities", examples: "Gold, Silver, Oil, Natural Gas" },
    { name: "Cryptocurrencies", examples: "Bitcoin, Ethereum, Altcoins" },
    { name: "Stocks", examples: "Apple, Tesla, NVIDIA, Microsoft" },
    { name: "Market Indices", examples: "S&P 500, NASDAQ, Dow Jones" }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Professional Trader",
      content: "This tool has transformed how I analyze the markets. The AI insights are incredibly accurate and save me hours of research each day."
    },
    {
      name: "Michael Chen",
      role: "Investment Analyst",
      content: "The multi-agent approach provides a depth of analysis I've never seen in any other platform. It's like having a team of experts at my fingertips."
    },
    {
      name: "David Rodriguez",
      role: "Crypto Enthusiast",
      content: "As someone who trades multiple asset classes, this platform's versatility is unmatched. It works equally well for forex, crypto, and stocks."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="text-center max-w-3xl mx-auto">
          <Badge className="mb-4 px-3 py-1 text-sm font-medium">
            <Zap className="mr-2 h-4 w-4" />
            AI-Powered Market Analysis
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Unlock <span className="text-blue-600">Market Insights</span> with Multi-Agent AI
          </h1>
          <p className="text-xl text-gray-600 mb-10">
            Analyze financial news, identify trading opportunities, and make informed decisions with our advanced AI-powered platform that supports all major asset classes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              onClick={handleGetStarted}
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg"
            >
              {isLoading ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  Getting Started...
                </>
              ) : (
                <>
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="px-8 py-3 text-lg"
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Learn More
            </Button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" className="container mx-auto px-4 py-16 bg-white rounded-2xl shadow-sm">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Powerful Features for Modern Traders
          </h2>
          <p className="text-lg text-gray-600">
            Our platform combines cutting-edge AI technology with real-time market data to provide unparalleled insights.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader>
                <div className="mb-4">
                  {feature.icon}
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-600">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Asset Types Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Analyze Any Financial Asset
          </h2>
          <p className="text-lg text-gray-600">
            Our platform supports all major asset classes with specialized analysis for each type.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {assetTypes.map((asset, index) => (
            <Card key={index} className="border-0 shadow-md hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <CardTitle className="text-lg">{asset.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">{asset.examples}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* How It Works Section */}
      <div className="container mx-auto px-4 py-16 bg-white rounded-2xl shadow-sm">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            How It Works
          </h2>
          <p className="text-lg text-gray-600">
            Our multi-agent AI system provides comprehensive market analysis in just a few simple steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {[
            { step: 1, title: "Input Asset", description: "Enter any financial asset for analysis" },
            { step: 2, title: "AI Analysis", description: "Our agents analyze relevant news and data" },
            { step: 3, title: "Generate Insights", description: "Receive comprehensive market insights" },
            { step: 4, title: "Take Action", description: "Make informed trading decisions" }
          ].map((item, index) => (
            <div key={index} className="text-center">
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">{item.step}</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
              <p className="text-gray-600">{item.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Testimonials */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Trusted by Traders Worldwide
          </h2>
          <p className="text-lg text-gray-600">
            Join thousands of professionals who rely on our platform for market insights.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="border-0 shadow-md">
              <CardContent className="pt-6">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center mr-3">
                    <Users className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-gray-600">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-gray-700 italic">"{testimonial.content}"</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Transform Your Trading?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of traders who use our AI-powered platform to make better investment decisions.
          </p>
          <Button 
            size="lg" 
            onClick={handleGetStarted}
            disabled={isLoading}
            className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 text-lg"
          >
            {isLoading ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
                Getting Started...
              </>
            ) : (
              <>
                Start Free Trial
                <ArrowRight className="ml-2 h-5 w-5" />
              </>
            )}
          </Button>
          <p className="text-blue-200 mt-4 text-sm">
            No credit card required. 14-day free trial.
          </p>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <ChartLine className="text-white h-5 w-5" />
                </div>
                <span className="text-xl font-bold">MacroTrade</span>
              </div>
              <p className="text-gray-400">
                AI-powered market analysis for modern traders.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">Features</a></li>
                <li><a href="#" className="hover:text-white">Pricing</a></li>
                <li><a href="#" className="hover:text-white">API</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Resources</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">Documentation</a></li>
                <li><a href="#" className="hover:text-white">Blog</a></li>
                <li><a href="#" className="hover:text-white">Support</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">About</a></li>
                <li><a href="#" className="hover:text-white">Careers</a></li>
                <li><a href="#" className="hover:text-white">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 MacroTrade Intelligence. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
