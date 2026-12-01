import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import api from '../services/api';
import { Target, Sparkles, BookOpen, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function Career() {
  const [careerGoal, setCareerGoal] = useState('');
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    loadRoadmap();
  }, []);

  const loadRoadmap = async () => {
    try {
      const { data } = await api.get('/career/roadmap');
      setRoadmap(data.roadmap);
      setCareerGoal(data.roadmap.careerGoal);
    } catch (error) {
      if (error.response?.status !== 404) {
        toast.error('Failed to load roadmap');
      }
    } finally {
      setInitialLoading(false);
    }
  };

  const generateRoadmap = async (e) => {
    e.preventDefault();
    if (!careerGoal.trim()) return;

    setLoading(true);
    try {
      const { data } = await api.post('/career/select-role', { careerGoal });
      setRoadmap(data.roadmap);
      toast.success('Roadmap generated!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate roadmap');
    } finally {
      setLoading(false);
    }
  };

  const updateProgress = async (progress) => {
    try {
      const { data } = await api.put('/career/update-progress', { progress });
      setRoadmap(data.roadmap);
      toast.success('Progress updated');
    } catch (error) {
      toast.error('Failed to update progress');
    }
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-subtle" data-testid="career-page">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-heading font-black text-primary tracking-tight">
            Career Roadmap
          </h1>
          <p className="text-text-muted mt-2">AI-generated learning path for your career goals</p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-6 h-6 text-primary" />
              Set Your Career Goal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={generateRoadmap} className="flex gap-2">
              <Input
                placeholder="e.g., MERN Developer, Data Scientist, DevOps Engineer"
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
                required
                data-testid="career-goal-input"
              />
              <Button type="submit" disabled={loading} data-testid="generate-roadmap-button">
                <Sparkles className="w-4 h-4 mr-2" />
                {loading ? 'Generating...' : 'Generate'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {roadmap && (
          <div className="space-y-6">
            <Card data-testid="roadmap-overview">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{roadmap.careerGoal}</CardTitle>
                    <CardDescription className="flex items-center gap-2 mt-1">
                      <Clock className="w-4 h-4" />
                      {roadmap.roadmap?.timeline}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-accent">{roadmap.progress}%</p>
                    <p className="text-sm text-text-muted">Progress</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="w-full bg-border rounded-full h-3 mb-4">
                  <div
                    className="bg-gradient-to-r from-primary to-accent h-3 rounded-full transition-all"
                    style={{ width: `${roadmap.progress}%` }}
                  />
                </div>
                <div className="flex gap-2">
                  {[0, 25, 50, 75, 100].map((val) => (
                    <Button
                      key={val}
                      variant={roadmap.progress === val ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => updateProgress(val)}
                      data-testid={`progress-${val}`}
                    >
                      {val}%
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {roadmap.roadmap?.skills?.length > 0 && (
              <Card data-testid="skills-card">
                <CardHeader>
                  <CardTitle>Required Skills</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {roadmap.roadmap.skills.map((skill, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 border border-border rounded-lg">
                        <div>
                          <p className="font-medium text-sm">{skill.name}</p>
                          <p className="text-xs text-text-muted">Level: {skill.level}</p>
                        </div>
                        <Badge variant={skill.priority === 'high' ? 'default' : 'outline'}>
                          {skill.priority}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {roadmap.roadmap?.phases?.length > 0 && (
              <Card data-testid="phases-card">
                <CardHeader>
                  <CardTitle>Learning Phases</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {roadmap.roadmap.phases.map((phase, idx) => (
                      <div key={idx} className="border-l-4 border-accent pl-4 py-2">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold">{phase.phase}</h3>
                          <Badge variant="outline">{phase.duration}</Badge>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {phase.topics?.map((topic, i) => (
                            <Badge key={i} variant="secondary">{topic}</Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {roadmap.roadmap?.resources?.length > 0 && (
              <Card data-testid="resources-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-6 h-6 text-secondary" />
                    Learning Resources
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {roadmap.roadmap.resources.map((resource, idx) => (
                      <a
                        key={idx}
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-3 border border-border rounded-lg hover:bg-background-subtle transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-sm">{resource.title}</p>
                            <p className="text-xs text-text-muted capitalize">{resource.type}</p>
                          </div>
                          <BookOpen className="w-4 h-4 text-secondary" />
                        </div>
                      </a>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
