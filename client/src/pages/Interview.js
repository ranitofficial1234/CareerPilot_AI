import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import api from '../services/api';
import { Play, Send, CheckCircle, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

export default function Interview() {
  const [step, setStep] = useState('setup'); // setup, interview, results
  const [careerGoal, setCareerGoal] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('intermediate');
  const [session, setSession] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(false);

  const startInterview = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await api.post('/interview/start', {
        careerGoal,
        experienceLevel,
      });
      setSession(data.session);
      setStep('interview');
      toast.success('Interview started!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to start interview');
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!answer.trim()) {
      toast.error('Please provide an answer');
      return;
    }

    setLoading(true);

    try {
      const currentQuestion = session.questions[currentQuestionIndex];
      const { data } = await api.post('/interview/answer', {
        sessionId: session._id,
        question: currentQuestion.question,
        answer,
      });

      setAnswers([...answers, { ...data.interviewAnswer }]);
      setAnswer('');

      if (currentQuestionIndex < session.questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        toast.success('Answer evaluated!');
      } else {
        await api.post(`/interview/complete/${session._id}`);
        setStep('results');
        toast.success('Interview completed!');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit answer');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'setup') {
    return (
      <div className="min-h-screen bg-background-subtle" data-testid="interview-setup">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-4xl font-heading font-black text-primary tracking-tight">
              Mock Interview
            </h1>
            <p className="text-text-muted mt-2">Practice with AI-generated interview questions</p>
          </div>

          <Card className="shadow-ai-glow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-accent" />
                Setup Your Interview
              </CardTitle>
              <CardDescription>Customize your practice session</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={startInterview} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="careerGoal">Career Goal</Label>
                  <Input
                    id="careerGoal"
                    placeholder="e.g., MERN Developer, Frontend Developer, Java Developer"
                    value={careerGoal}
                    onChange={(e) => setCareerGoal(e.target.value)}
                    required
                    data-testid="career-goal-input"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="experienceLevel">Experience Level</Label>
                  <Select
                    id="experienceLevel"
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    data-testid="experience-level-select"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </Select>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={loading}
                  data-testid="start-interview-button"
                >
                  {loading ? 'Starting...' : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      Start Interview
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (step === 'interview') {
    const currentQuestion = session.questions[currentQuestionIndex];

    return (
      <div className="min-h-screen bg-background-subtle" data-testid="interview-questions">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <Badge>Question {currentQuestionIndex + 1} of {session.questions.length}</Badge>
              <Badge variant="accent">{currentQuestion.category}</Badge>
            </div>
            <div className="w-full bg-border rounded-full h-2">
              <div
                className="bg-accent h-2 rounded-full transition-all"
                style={{ width: `${((currentQuestionIndex + 1) / session.questions.length) * 100}%` }}
              />
            </div>
          </div>

          <Card className="mb-6" data-testid="question-card">
            <CardHeader>
              <CardTitle>{currentQuestion.question}</CardTitle>
              <CardDescription>
                Difficulty: {currentQuestion.difficulty}
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Your Answer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Type your answer here..."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                rows={8}
                data-testid="answer-textarea"
              />
              <Button
                onClick={submitAnswer}
                disabled={loading}
                className="w-full"
                data-testid="submit-answer-button"
              >
                {loading ? 'Evaluating...' : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    {currentQuestionIndex < session.questions.length - 1 ? 'Next Question' : 'Complete Interview'}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (step === 'results') {
    const avgScore = answers.reduce((sum, a) => sum + (a.evaluation?.overallScore || 0), 0) / answers.length;

    return (
      <div className="min-h-screen bg-background-subtle" data-testid="interview-results">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8 text-center">
            <CheckCircle className="w-16 h-16 text-success mx-auto mb-4" />
            <h1 className="text-4xl font-heading font-black text-primary tracking-tight">
              Interview Complete!
            </h1>
            <p className="text-2xl text-text-muted mt-2">Overall Score: {Math.round(avgScore)}%</p>
          </div>

          <div className="space-y-6">
            {answers.map((answer, idx) => (
              <Card key={idx} data-testid={`result-${idx}`}>
                <CardHeader>
                  <CardTitle className="text-lg">Question {idx + 1}</CardTitle>
                  <CardDescription>{answer.question}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-xs text-text-muted">Your Answer</Label>
                    <p className="text-sm mt-1">{answer.answer}</p>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <Label className="text-xs">Communication</Label>
                      <p className="text-2xl font-bold text-primary">
                        {answer.evaluation?.communicationScore || 0}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs">Technical</Label>
                      <p className="text-2xl font-bold text-secondary">
                        {answer.evaluation?.technicalScore || 0}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs">Confidence</Label>
                      <p className="text-2xl font-bold text-accent">
                        {answer.evaluation?.confidence || 0}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs">Grammar</Label>
                      <p className="text-2xl font-bold text-success">
                        {answer.evaluation?.grammar || 0}
                      </p>
                    </div>
                  </div>

                  {answer.evaluation?.suggestions?.length > 0 && (
                    <div>
                      <Label className="text-accent">Suggestions</Label>
                      <ul className="mt-2 space-y-1">
                        {answer.evaluation.suggestions.map((suggestion, i) => (
                          <li key={i} className="text-sm text-text-muted flex items-start gap-2">
                            <span className="text-accent">•</span>
                            {suggestion}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-8 flex justify-center gap-4">
            <Button onClick={() => window.location.reload()} data-testid="new-interview-button">
              Start New Interview
            </Button>
            <Button variant="outline" onClick={() => window.location.href = '/dashboard'}>
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }
}