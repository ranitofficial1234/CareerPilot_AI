import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Select } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { Label } from '../components/ui/label';
import api from '../services/api';
import { Code, Play, Award } from 'lucide-react';
import { toast } from 'sonner';

export default function Coding() {
  const [questions, setQuestions] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    try {
      const { data } = await api.get('/coding/questions');
      setQuestions(data.questions);
    } catch (error) {
      toast.error('Failed to load questions');
    }
  };

  const submitCode = async () => {
    if (!code.trim()) {
      toast.error('Please write some code');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/coding/submit', {
        questionId: selectedQuestion._id,
        code,
        language,
      });
      setEvaluation(data.evaluation);
      toast.success('Code evaluated!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Evaluation failed');
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    const colors = { Easy: 'success', Medium: 'secondary', Hard: 'default' };
    return colors[difficulty] || 'default';
  };

  return (
    <div className="min-h-screen bg-background-subtle" data-testid="coding-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-heading font-black text-primary tracking-tight">
            Coding Challenges
          </h1>
          <p className="text-text-muted mt-2">Practice coding problems with AI evaluation</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Question Bank</CardTitle>
                <CardDescription>{questions.length} questions available</CardDescription>
              </CardHeader>
              <CardContent>
                {questions.length === 0 ? (
                  <p className="text-sm text-text-muted">No questions available yet. Admin can add via the admin panel.</p>
                ) : (
                  <div className="space-y-2">
                    {questions.map((q) => (
                      <div
                        key={q._id}
                        onClick={() => {
                          setSelectedQuestion(q);
                          setCode('');
                          setEvaluation(null);
                        }}
                        className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedQuestion?._id === q._id
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:bg-background-subtle'
                        }`}
                        data-testid={`question-item-${q._id}`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-medium text-sm">{q.title}</p>
                          <Badge variant={getDifficultyColor(q.difficulty)}>{q.difficulty}</Badge>
                        </div>
                        <p className="text-xs text-text-muted">{q.category}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            {!selectedQuestion ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Code className="w-16 h-16 text-text-muted mx-auto mb-4" />
                  <p className="text-text-muted">Select a question to start coding</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                <Card data-testid="selected-question">
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <CardTitle>{selectedQuestion.title}</CardTitle>
                      <Badge variant={getDifficultyColor(selectedQuestion.difficulty)}>
                        {selectedQuestion.difficulty}
                      </Badge>
                    </div>
                    <CardDescription>{selectedQuestion.category}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm whitespace-pre-wrap">{selectedQuestion.description}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Your Solution</CardTitle>
                      <Select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-40"
                        data-testid="language-select"
                      >
                        <option value="javascript">JavaScript</option>
                        <option value="python">Python</option>
                        <option value="java">Java</option>
                        <option value="cpp">C++</option>
                      </Select>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Textarea
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder="// Write your solution here..."
                      className="font-mono text-sm min-h-[300px]"
                      data-testid="code-editor"
                    />
                    <Button
                      onClick={submitCode}
                      disabled={loading}
                      className="w-full"
                      data-testid="submit-code-button"
                    >
                      {loading ? 'Evaluating...' : (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          Submit Solution
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>

                {evaluation && (
                  <Card className="shadow-ai-glow" data-testid="code-evaluation">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Award className="w-6 h-6 text-accent" />
                        Evaluation Results
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <Label className="text-xs">Correctness</Label>
                          <p className="text-2xl font-bold text-primary">{evaluation.correctness || 0}%</p>
                        </div>
                        <div>
                          <Label className="text-xs">Readability</Label>
                          <p className="text-2xl font-bold text-secondary">{evaluation.readability || 0}%</p>
                        </div>
                        <div>
                          <Label className="text-xs">Time Complexity</Label>
                          <p className="text-lg font-bold text-accent">{evaluation.timeComplexity || 'N/A'}</p>
                        </div>
                        <div>
                          <Label className="text-xs">Space Complexity</Label>
                          <p className="text-lg font-bold text-success">{evaluation.spaceComplexity || 'N/A'}</p>
                        </div>
                      </div>

                      <div>
                        <Label>Overall Score</Label>
                        <div className="w-full bg-border rounded-full h-4 mt-2">
                          <div
                            className="bg-gradient-to-r from-primary to-accent h-4 rounded-full flex items-center justify-end pr-2"
                            style={{ width: `${evaluation.overallScore || 0}%` }}
                          >
                            <span className="text-xs font-bold text-white">{evaluation.overallScore || 0}%</span>
                          </div>
                        </div>
                      </div>

                      {evaluation.suggestions?.length > 0 && (
                        <div>
                          <Label className="text-accent">Suggestions</Label>
                          <ul className="mt-2 space-y-1">
                            {evaluation.suggestions.map((suggestion, i) => (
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
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
