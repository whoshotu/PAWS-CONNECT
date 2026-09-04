import { useState } from 'react';
import { PawPrint, Heart, Shield, MapPin, Users, Stethoscope, ArrowRight, Star, ChevronRight } from 'lucide-react';

interface LandingPageProps {
  onLogin: () => void;
  onSignUp: () => void;
}

export function LandingPage({ onLogin, onSignUp }: LandingPageProps) {
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);

  const features = [
    {
      icon: PawPrint,
      title: 'Pet Profiles',
      description: 'Create beautiful profiles for each of your pets with photos, breed info, and personality tags.',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      icon: Users,
      title: 'Community Feed',
      description: 'Share updates, photos, and stories with a passionate community of pet lovers.',
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-600',
    },
    {
      icon: MapPin,
      title: 'Local Meetups',
      description: 'Organize and discover pet playdates, walks, and events happening near you.',
      color: 'from-emerald-500 to-emerald-600',
      bgColor: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      icon: Stethoscope,
      title: 'Health Tracking',
      description: 'Keep a complete wellness log with vet visits, vaccinations, and medication reminders.',
      color: 'from-rose-500 to-rose-600',
      bgColor: 'bg-rose-50',
      iconColor: 'text-rose-600',
    },
    {
      icon: Shield,
      title: 'Privacy First',
      description: 'Your data is protected with enterprise-grade encryption and GDPR-compliant consent controls.',
      color: 'from-amber-500 to-amber-600',
      bgColor: 'bg-amber-50',
      iconColor: 'text-amber-600',
    },
    {
      icon: Heart,
      title: 'Accessibility',
      description: 'Built-in dark mode, dyslexia-friendly fonts, high contrast, and adjustable text sizes.',
      color: 'from-pink-500 to-pink-600',
      bgColor: 'bg-pink-50',
      iconColor: 'text-pink-600',
    },
  ];

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-xl">
                <PawPrint className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-xl font-bold text-gray-900 tracking-tight">Pawz-Connect</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={onLogin}
                className="px-5 py-2 text-sm font-semibold text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-xl transition-all"
              >
                Log In
              </button>
              <button
                onClick={onSignUp}
                className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-200/50 transition-all hover:shadow-lg hover:shadow-blue-200/60 active:scale-[0.98]"
              >
                Sign Up Free
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28 px-4">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-blue-100/40 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '6s' }} />
          <div className="absolute bottom-10 right-1/4 w-[400px] h-[400px] bg-purple-100/30 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '8s' }} />
          <div className="absolute top-1/2 left-1/2 w-[300px] h-[300px] bg-emerald-100/20 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '10s' }} />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-100 rounded-full text-sm font-medium text-blue-700 mb-8">
            <Star className="w-4 h-4 fill-blue-500 text-blue-500" />
            The #1 Social Platform for Pets
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gray-900 tracking-tight leading-[1.1] mb-6">
            Where Every Paw
            <br />
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">
              Finds Its Pack
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Connect with fellow pet parents, share adorable moments, organize local meetups, 
            and track your pet's health — all in one beautiful, secure platform.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <button
              onClick={onSignUp}
              className="group flex items-center gap-2 px-8 py-4 text-lg font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-2xl shadow-xl shadow-blue-200/50 transition-all hover:shadow-2xl hover:shadow-blue-300/50 active:scale-[0.98]"
            >
              Get Started — It's Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={onLogin}
              className="flex items-center gap-2 px-8 py-4 text-lg font-semibold text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-2xl border border-gray-200 transition-all"
            >
              I Already Have an Account
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 sm:py-28 px-4 bg-gray-50/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
              Everything Your Pet Needs
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              A complete toolkit for modern pet parents — from social networking to health management.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  onMouseEnter={() => setHoveredFeature(index)}
                  onMouseLeave={() => setHoveredFeature(null)}
                  className={`group relative p-8 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 cursor-default ${
                    hoveredFeature === index ? 'scale-[1.02] -translate-y-1' : ''
                  }`}
                >
                  <div className={`w-14 h-14 ${feature.bgColor} rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className={`w-7 h-7 ${feature.iconColor}`} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 sm:py-28 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="relative p-12 sm:p-16 bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 rounded-3xl shadow-2xl overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-0 left-0 w-40 h-40 bg-white/5 rounded-full blur-2xl" />
            <div className="absolute bottom-0 right-0 w-60 h-60 bg-white/5 rounded-full blur-2xl" />

            <div className="relative z-10">
              <PawPrint className="w-16 h-16 text-white/20 mx-auto mb-6" />
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
                Ready to Join the Pack?
              </h2>
              <p className="text-lg text-blue-100 max-w-xl mx-auto mb-8">
                Create your free account today and start connecting with pet lovers in your area. 
                Your furry friend deserves a social life too!
              </p>
              <button
                onClick={onSignUp}
                className="group inline-flex items-center gap-2 px-8 py-4 text-lg font-bold text-blue-700 bg-white hover:bg-blue-50 rounded-2xl shadow-lg transition-all hover:shadow-xl active:scale-[0.98]"
              >
                Create Your Free Account
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <PawPrint className="w-5 h-5 text-blue-600" />
            <span className="font-bold text-gray-900">Pawz-Connect</span>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <p className="text-sm text-gray-500">© 2026 Pawz-Connect. All rights reserved.</p>
            <div className="flex gap-4 text-sm">
              <a href="https://www.iubenda.com/privacy-policy/17009846" rel="noreferrer nofollow" target="_blank" className="text-gray-400 hover:text-blue-600 transition-colors">Privacy Policy</a>
              <span className="text-gray-200">|</span>
              <a href="#" role="button" className="iubenda-advertising-preferences-link text-gray-400 hover:text-blue-600 transition-colors">Cookie Preferences</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
