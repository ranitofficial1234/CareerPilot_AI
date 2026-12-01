import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import api from '../../services/api';
import { Users, FileText, Briefcase, Code, MessageSquare, Bell, Shield, Trash2, UserCheck } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [newQuestion, setNewQuestion] = useState({ title: '', description: '', difficulty: 'Easy', category: '' });
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', message: '', type: 'info' });

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [dashRes, usersRes, questionsRes, annRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/users'),
        api.get('/coding/questions'),
        api.get('/admin/announcements'),
      ]);
      setStats(dashRes.data);
      setUsers(usersRes.data.users);
      setQuestions(questionsRes.data.questions);
      setAnnouncements(annRes.data.announcements);
    } catch (error) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user? This action cannot be undone.')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(users.filter(u => u._id !== id));
      toast.success('User deleted');
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  const createQuestion = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/admin/questions', newQuestion);
      setQuestions([data.question, ...questions]);
      setNewQuestion({ title: '', description: '', difficulty: 'Easy', category: '' });
      toast.success('Question created');
    } catch (error) {
      toast.error('Failed to create question');
    }
  };

  const deleteQuestion = async (id) => {
    if (!confirm('Delete this question?')) return;
    try {
      await api.delete(`/admin/questions/${id}`);
      setQuestions(questions.filter(q => q._id !== id));
      toast.success('Question deleted');
    } catch (error) {
      toast.error('Failed to delete question');
    }
  };

  const createAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/admin/announcements', newAnnouncement);
      setAnnouncements([data.announcement, ...announcements]);
      setNewAnnouncement({ title: '', message: '', type: 'info' });
      toast.success('Announcement created');
    } catch (error) {
      toast.error('Failed to create announcement');
    }
  };

  const deleteAnnouncement = async (id) => {
    if (!confirm('Delete this announcement?')) return;
    try {
      await api.delete(`/admin/announcements/${id}`);
      setAnnouncements(announcements.filter(a => a._id !== id));
      toast.success('Announcement deleted');
    } catch (error) {
      toast.error('Failed to delete announcement');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Shield },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'questions', label: 'Coding Questions', icon: Code },
    { id: 'announcements', label: 'Announcements', icon: Bell },
  ];

  return (
    <div className="min-h-screen bg-background-subtle" data-testid="admin-dashboard">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-heading font-black text-primary tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-text-muted mt-2">Manage users, content, and platform analytics</p>
        </div>

        <div className="flex flex-wrap gap-2 mb-8 border-b border-border">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary text-primary font-medium'
                    : 'border-transparent text-text-muted hover:text-text-main'
                }`}
                data-testid={`admin-tab-${tab.id}`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === 'overview' && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <Card data-testid="admin-stat-users">
                <CardHeader>
                  <Users className="w-8 h-8 text-primary mb-2" />
                  <CardTitle className="text-3xl">{stats.stats.totalUsers}</CardTitle>
                  <CardDescription>Total Users</CardDescription>
                </CardHeader>
              </Card>
              <Card data-testid="admin-stat-verified">
                <CardHeader>
                  <UserCheck className="w-8 h-8 text-success mb-2" />
                  <CardTitle className="text-3xl">{stats.stats.verifiedUsers}</CardTitle>
                  <CardDescription>Verified Users</CardDescription>
                </CardHeader>
              </Card>
              <Card data-testid="admin-stat-resumes">
                <CardHeader>
                  <FileText className="w-8 h-8 text-accent mb-2" />
                  <CardTitle className="text-3xl">{stats.stats.totalResumes}</CardTitle>
                  <CardDescription>Resumes Uploaded</CardDescription>
                </CardHeader>
              </Card>
              <Card data-testid="admin-stat-interviews">
                <CardHeader>
                  <Briefcase className="w-8 h-8 text-secondary mb-2" />
                  <CardTitle className="text-3xl">{stats.stats.totalInterviews}</CardTitle>
                  <CardDescription>Interview Sessions</CardDescription>
                </CardHeader>
              </Card>
            </div>

            {stats.topCareerGoals?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Popular Career Goals</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {stats.topCareerGoals.map((goal, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 border border-border rounded-lg">
                        <span className="font-medium">{goal._id}</span>
                        <Badge>{goal.count} interviews</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>{users.length} total users</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {users.map((user) => (
                  <div key={user._id} className="flex items-center justify-between p-4 border border-border rounded-lg" data-testid={`user-row-${user._id}`}>
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-sm text-text-muted">{user.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={user.role === 'admin' ? 'default' : 'outline'}>{user.role}</Badge>
                      {user.isVerified && <Badge variant="success">Verified</Badge>}
                      {user.role !== 'admin' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => deleteUser(user._id)}
                          data-testid={`delete-user-${user._id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'questions' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Add New Question</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={createQuestion} className="space-y-3">
                  <input
                    type="text"
                    placeholder="Question Title"
                    value={newQuestion.title}
                    onChange={(e) => setNewQuestion({ ...newQuestion, title: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-border"
                    required
                    data-testid="new-question-title"
                  />
                  <textarea
                    placeholder="Question Description"
                    value={newQuestion.description}
                    onChange={(e) => setNewQuestion({ ...newQuestion, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-md border border-border min-h-[100px]"
                    required
                    data-testid="new-question-description"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={newQuestion.difficulty}
                      onChange={(e) => setNewQuestion({ ...newQuestion, difficulty: e.target.value })}
                      className="h-10 px-3 rounded-md border border-border"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Category (e.g., Arrays, Strings)"
                      value={newQuestion.category}
                      onChange={(e) => setNewQuestion({ ...newQuestion, category: e.target.value })}
                      className="h-10 px-3 rounded-md border border-border"
                      required
                      data-testid="new-question-category"
                    />
                  </div>
                  <Button type="submit" data-testid="create-question-button">Create Question</Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Question Bank ({questions.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {questions.map((q) => (
                    <div key={q._id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                      <div>
                        <p className="font-medium">{q.title}</p>
                        <p className="text-sm text-text-muted">{q.category}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge>{q.difficulty}</Badge>
                        <Button variant="outline" size="sm" onClick={() => deleteQuestion(q._id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'announcements' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Post Announcement</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={createAnnouncement} className="space-y-3">
                  <input
                    type="text"
                    placeholder="Title"
                    value={newAnnouncement.title}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-border"
                    required
                    data-testid="new-announcement-title"
                  />
                  <textarea
                    placeholder="Message"
                    value={newAnnouncement.message}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, message: e.target.value })}
                    className="w-full px-3 py-2 rounded-md border border-border min-h-[100px]"
                    required
                    data-testid="new-announcement-message"
                  />
                  <select
                    value={newAnnouncement.type}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, type: e.target.value })}
                    className="h-10 px-3 rounded-md border border-border"
                  >
                    <option value="info">Info</option>
                    <option value="warning">Warning</option>
                    <option value="success">Success</option>
                  </select>
                  <Button type="submit" data-testid="create-announcement-button">Post Announcement</Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Announcements ({announcements.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {announcements.map((a) => (
                    <div key={a._id} className="p-4 border border-border rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-medium">{a.title}</h3>
                          <p className="text-sm text-text-muted mt-1">{a.message}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge>{a.type}</Badge>
                          <Button variant="outline" size="sm" onClick={() => deleteAnnouncement(a._id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
