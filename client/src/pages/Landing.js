import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Rocket, Target, TrendingUp, Sparkles } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen" data-testid="landing-page">
      <section className="relative bg-gradient-to-br from-primary via-secondary to-accent text-white py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-6">
            <h1 className="text-5xl md:text-6xl font-heading font-black tracking-tight">
              Master Your<br />Interview Skills with AI
            </h1>
            <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto">
              Prepare for technical and HR interviews with personalized AI coaching, instant feedback, and career guidance
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Button
                size="lg"
                className="bg-white text-primary hover:bg-white/90 text-lg px-8"
                onClick={() => window.location.href = '/register'}
                data-testid="get-started-btn"
              >
                <Rocket className="w-5 h-5 mr-2" />
                Get Started Free
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white/10 text-lg px-8"
                onClick={() => window.location.href = '/login'}
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-background-subtle">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-heading font-bold text-center mb-12 text-primary">
            Everything You Need to Ace Your Interview
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card data-testid="feature-resume">
              <CardHeader>
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                  <Target className="w-6 h-6 text-accent" />
                </div>
                <CardTitle>AI Resume Analysis</CardTitle>
                <CardDescription>
                  Get instant ATS scoring and detailed feedback to optimize your resume for success
                </CardDescription>
              </CardHeader>
            </Card>

            <Card data-testid="feature-interview">
              <CardHeader>
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6 text-secondary" />
                </div>
                <CardTitle>Mock Interviews</CardTitle>
                <CardDescription>
                  Practice with AI-generated questions tailored to your career goal and experience level
                </CardDescription>
              </CardHeader>
            </Card>

            <Card data-testid="feature-coding">
              <CardHeader>
                <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-success" />
                </div>
                <CardTitle>Coding Practice</CardTitle>
                <CardDescription>
                  Solve coding challenges with instant AI evaluation and improvement suggestions
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-heading font-bold mb-6 text-primary">
            Ready to Land Your Dream Job?
          </h2>
          <p className="text-xl text-text-muted mb-8">
            Join thousands of successful candidates who prepared with CareerPilot
          </p>
          <Button
            size="lg"
            className="text-lg px-8"
            onClick={() => window.location.href = '/register'}
            data-testid="cta-button"
          >
            Start Preparing Now
          </Button>
        </div>
      </section>
    </div>
  );
}