import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SmoothScrollProvider } from './components/providers/SmoothScrollProvider';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

// Lazy-loaded pages with code splitting
const Landing = lazy(() => import('./pages/Landing').then((m) => ({ default: m.Landing || m.default })));
const Pricing = lazy(() => import('./pages/Pricing').then((m) => ({ default: m.Pricing || m.default })));
const SignIn = lazy(() => import('./pages/SignIn').then((m) => ({ default: m.SignIn || m.default })));
const SignUp = lazy(() => import('./pages/SignUp').then((m) => ({ default: m.SignUp || m.default })));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword').then((m) => ({ default: m.ForgotPassword || m.default })));
const ResetPassword = lazy(() => import('./pages/ResetPassword').then((m) => ({ default: m.ResetPassword || m.default })));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail').then((m) => ({ default: m.VerifyEmail || m.default })));
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard || m.default })));
const Resumes = lazy(() => import('./pages/Resumes').then((m) => ({ default: m.Resumes || m.default })));
const ResumeDetails = lazy(() => import('./pages/ResumeDetails').then((m) => ({ default: m.ResumeDetails || m.default })));
const Jobs = lazy(() => import('./pages/Jobs').then((m) => ({ default: m.Jobs || m.default })));
const JobAnalyzer = lazy(() => import('./pages/JobAnalyzer').then((m) => ({ default: m.JobAnalyzer || m.default })));
const JobDetails = lazy(() => import('./pages/JobDetails').then((m) => ({ default: m.JobDetails || m.default })));
const Applications = lazy(() => import('./pages/Applications').then((m) => ({ default: m.Applications || m.default })));
const ApplicationDetails = lazy(() => import('./pages/ApplicationDetails').then((m) => ({ default: m.ApplicationDetails || m.default })));
const Interview = lazy(() => import('./pages/Interview').then((m) => ({ default: m.Interview || m.default })));
const Analytics = lazy(() => import('./pages/Analytics').then((m) => ({ default: m.Analytics || m.default })));
const Settings = lazy(() => import('./pages/Settings').then((m) => ({ default: m.Settings || m.default })));
const HelpSupport = lazy(() => import('./pages/HelpSupport').then((m) => ({ default: m.HelpSupport || m.default })));

function PageFallbackLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center space-y-3">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="font-body-medium text-text-secondary text-sm">Loading workspace...</p>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="font-body-medium text-text-secondary">Loading workspace...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return null;
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <Router>
        <AuthProvider>
          <SmoothScrollProvider>
            <Suspense fallback={<PageFallbackLoader />}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Landing />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/login" element={<PublicOnlyRoute><SignIn /></PublicOnlyRoute>} />
                <Route path="/register" element={<PublicOnlyRoute><SignUp /></PublicOnlyRoute>} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/verify-email" element={<VerifyEmail />} />

                {/* Protected Routes */}
                <Route path="/onboarding" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/resumes" element={<ProtectedRoute><Resumes /></ProtectedRoute>} />
                <Route path="/resumes/:id" element={<ProtectedRoute><ResumeDetails /></ProtectedRoute>} />
                <Route path="/jobs" element={<ProtectedRoute><Jobs /></ProtectedRoute>} />
                <Route path="/jobs/analyze" element={<ProtectedRoute><JobAnalyzer /></ProtectedRoute>} />
                <Route path="/jobs/:id" element={<ProtectedRoute><JobDetails /></ProtectedRoute>} />
                <Route path="/applications" element={<ProtectedRoute><Applications /></ProtectedRoute>} />
                <Route path="/applications/:id" element={<ProtectedRoute><ApplicationDetails /></ProtectedRoute>} />
                <Route path="/interview" element={<ProtectedRoute><Interview /></ProtectedRoute>} />
                <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                <Route path="/settings/profile" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                <Route path="/settings/security" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                <Route path="/settings/billing" element={<ProtectedRoute><Pricing /></ProtectedRoute>} />
                <Route path="/help" element={<ProtectedRoute><HelpSupport /></ProtectedRoute>} />
                <Route path="/help-support" element={<Navigate to="/help" replace />} />

                {/* Catch All */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </SmoothScrollProvider>
        </AuthProvider>
      </Router>
    </GoogleOAuthProvider>
  );
}
