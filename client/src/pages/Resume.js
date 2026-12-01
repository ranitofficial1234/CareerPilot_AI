import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import api from '../services/api';
import { Upload, FileText, Download, Trash2, Award, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

export default function Resume() {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadResume();
  }, []);

  const loadResume = async () => {
    try {
      const { data } = await api.get('/resume');
      setResume(data.resume);
    } catch (error) {
      if (error.response?.status !== 404) {
        toast.error('Failed to load resume');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const { data } = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResume(data.resume);
      toast.success('Resume uploaded and analyzed successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete your resume?')) return;

    try {
      await api.delete('/resume');
      setResume(null);
      toast.success('Resume deleted successfully');
    } catch (error) {
      toast.error('Failed to delete resume');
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
    <div className="min-h-screen bg-background-subtle" data-testid="resume-page">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-heading font-black text-primary tracking-tight">
            Resume Analysis
          </h1>
          <p className="text-text-muted mt-2">Upload your resume for AI-powered analysis and ATS scoring</p>
        </div>

        {!resume ? (
          <Card className="shadow-ai-glow" data-testid="upload-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-6 h-6 text-accent" />
                Upload Your Resume
              </CardTitle>
              <CardDescription>Upload a PDF file (max 5MB) for instant AI analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed border-border rounded-lg p-12 text-center">
                <FileText className="w-12 h-12 text-text-muted mx-auto mb-4" />
                <p className="text-text-muted mb-4">Drag and drop or click to upload</p>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleUpload}
                  className="hidden"
                  id="resume-upload"
                  disabled={uploading}
                  data-testid="resume-upload-input"
                />
                <label htmlFor="resume-upload">
                  <Button as="span" disabled={uploading} data-testid="resume-upload-button">
                    {uploading ? 'Uploading...' : 'Select PDF File'}
                  </Button>
                </label>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card data-testid="resume-info">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-6 h-6 text-primary" />
                      {resume.fileName}
                    </CardTitle>
                    <CardDescription>
                      Uploaded on {new Date(resume.createdAt).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(resume.fileUrl, '_blank')}
                      data-testid="resume-download-button"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleDelete}
                      data-testid="resume-delete-button"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {resume.analysis && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card data-testid="resume-score-card">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <Award className="w-8 h-8 text-accent" />
                        <div className="text-4xl font-bold text-primary">
                          {resume.analysis.resumeScore || 0}
                        </div>
                      </div>
                      <CardTitle className="text-lg mt-4">Resume Score</CardTitle>
                      <CardDescription>Overall quality rating</CardDescription>
                    </CardHeader>
                  </Card>

                  <Card data-testid="ats-score-card">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <TrendingUp className="w-8 h-8 text-success" />
                        <div className="text-4xl font-bold text-success">
                          {resume.analysis.atsScore || 0}
                        </div>
                      </div>
                      <CardTitle className="text-lg mt-4">ATS Score</CardTitle>
                      <CardDescription>Applicant Tracking System compatibility</CardDescription>
                    </CardHeader>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card data-testid="strengths-card">
                    <CardHeader>
                      <CardTitle className="text-success">Strengths</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {resume.analysis.strengths?.map((strength, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Badge variant="success" className="mt-0.5">✓</Badge>
                            <span className="text-sm">{strength}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <Card data-testid="weaknesses-card">
                    <CardHeader>
                      <CardTitle className="text-red-600">Weaknesses</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {resume.analysis.weaknesses?.map((weakness, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Badge variant="outline" className="mt-0.5">!</Badge>
                            <span className="text-sm">{weakness}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </div>

                <Card data-testid="suggestions-card">
                  <CardHeader>
                    <CardTitle className="text-accent">Improvement Suggestions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {resume.analysis.suggestions?.map((suggestion, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Badge variant="accent" className="mt-0.5">{idx + 1}</Badge>
                          <span className="text-sm">{suggestion}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}