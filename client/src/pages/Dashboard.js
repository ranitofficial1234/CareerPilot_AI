import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import api from '../services/api';
import { FileText, Briefcase, Code, TrendingUp, Upload, Play, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const { data } = await api.get('/dashboard');
      setDashboard(data);
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-subtle" data-testid="dashboard-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-heading font-black text-primary tracking-tight">
            Dashboard
          </h1>
          <p className="text-text-muted mt-2">Track your interview preparation progress</p>
        </div>

        {dashboard?.announcements?.length > 0 && (
          <div className="mb-6">
            {dashboard.announcements.map((announcement) => (
              <div
                key={announcement._id}
                className="bg-accent/10 border border-accent/20 rounded-lg p-4 mb-3"
                data-testid="announcement"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-accent mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-primary">{announcement.title}</h3>
                    <p className="text-sm text-text-muted">{announcement.message}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
          <Card data-testid="stat-interviews">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Briefcase className="w-8 h-8 text-secondary" />
                <Badge variant="secondary">{dashboard?.stats?.totalInterviews || 0}</Badge>
              </div>
              <CardTitle className="text-lg mt-4">Interviews</CardTitle>
              <CardDescription>
                Avg Score: {Math.round(dashboard?.stats?.averageInterviewScore || 0)}%
              </CardDescription>
            </CardHeader>
          </Card>

          <Card data-testid="stat-coding">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Code className="w-8 h-8 text-success" />
                <Badge variant="success">{dashboard?.stats?.codingSubmissions || 0}</Badge>
              </div>
              <CardTitle className="text-lg mt-4">Coding</CardTitle>
              <CardDescription>
                Avg Score: {Math.round(dashboard?.stats?.averageCodingScore || 0)}%
              </CardDescription>
            </CardHeader>
          </Card>

          <Card data-testid="stat-progress">
            <CardHeader>
              <div className="flex items-center justify-between">
                <TrendingUp className="w-8 h-8 text-accent" />
                <Badge variant="accent">{dashboard?.stats?.careerProgress || 0}%</Badge>
              </div>
              <CardTitle className="text-lg mt-4">Progress</CardTitle>
              <CardDescription>Career Roadmap</CardDescription>
            </CardHeader>
          </Card>

          <Card data-testid="stat-resume">
            <CardHeader>
              <div className="flex items-center justify-between">
                <FileText className="w-8 h-8 text-primary" />
                <Badge>{dashboard?.resume ? 'Uploaded' : 'None'}</Badge>
              </div>
              <CardTitle className="text-lg mt-4">Resume</CardTitle>
              <CardDescription>
                {dashboard?.resume ? `Score: ${dashboard.resume.analysis?.resumeScore || 'N/A'}` : 'Not uploaded'}
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Get started with interview preparation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {!dashboard?.resume && (
                  <Link to="/resume">
                    <Button className="w-full justify-start" variant="outline" data-testid="action-upload-resume">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Resume
                    </Button>
                  </Link>
                )}
                <Link to="/interview">
                  <Button className="w-full justify-start" variant="outline" data-testid="action-start-interview">
                    <Play className="w-4 h-4 mr-2" />
                    Start Mock Interview
                  </Button>
                </Link>
                <Link to="/coding">
                  <Button className="w-full justify-start" variant="outline" data-testid="action-coding-practice">
                    <Code className="w-4 h-4 mr-2" />
                    Practice Coding
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Interviews</CardTitle>
              <CardDescription>Your latest practice sessions</CardDescription>
            </CardHeader>
            <CardContent>
              {dashboard?.recentInterviews?.length > 0 ? (
                <div className="space-y-3">
                  {dashboard.recentInterviews.slice(0, 5).map((interview) => (
                    <Link
                      key={interview._id}
                      to={`/interview/${interview._id}`}
                      className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-background-subtle transition-colors"
                    >
                      <div>
                        <p className="font-medium text-sm">{interview.careerGoal}</p>
                        <p className="text-xs text-text-muted">
                          {new Date(interview.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge>{interview.status}</Badge>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted">No interviews yet. Start your first one!</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}