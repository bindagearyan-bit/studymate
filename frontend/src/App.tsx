import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './store/AuthContext';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';

const StudentDashboard = lazy(() =>
  import('./pages/StudentDashboard').then((m) => ({ default: m.StudentDashboard }))
);
const FlashcardGenerator = lazy(() =>
  import('./pages/FlashcardGenerator').then((m) => ({ default: m.FlashcardGenerator }))
);
const InteractiveFlashcards = lazy(() =>
  import('./pages/InteractiveFlashcards').then((m) => ({ default: m.InteractiveFlashcards }))
);
const MemeMindPage = lazy(() =>
  import('./pages/MemeMindPage').then((m) => ({ default: m.MemeMindPage }))
);
const QuizArena = lazy(() =>
  import('./pages/QuizArena').then((m) => ({ default: m.QuizArena }))
);
const AnalyticsPage = lazy(() =>
  import('./pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);
const ExamReadyPage = lazy(() =>
  import('./pages/ExamReadyPage').then((m) => ({ default: m.ExamReadyPage }))
);

const PageLoader = () => (
  <div className="min-h-screen bg-nb-cream bg-dots flex items-center justify-center p-4">
    <div className="bg-nb-yellow border-2 border-nb-black shadow-brutal px-6 py-3 rounded-xl font-display font-bold text-sm">
      LOADING STUDYMATE AI...
    </div>
  </div>
);

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/auth?mode=signin" replace />;
  return <>{children}</>;
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/generator"
              element={
                <ProtectedRoute>
                  <FlashcardGenerator />
                </ProtectedRoute>
              }
            />
            <Route
              path="/study"
              element={
                <ProtectedRoute>
                  <InteractiveFlashcards />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mememind"
              element={
                <ProtectedRoute>
                  <MemeMindPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/quiz"
              element={
                <ProtectedRoute>
                  <QuizArena />
                </ProtectedRoute>
              }
            />
            <Route
              path="/analytics"
              element={
                <ProtectedRoute>
                  <AnalyticsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/examready"
              element={
                <ProtectedRoute>
                  <ExamReadyPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
