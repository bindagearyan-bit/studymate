import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './store/AuthContext';
import { ThemeProvider } from './store/ThemeContext';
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

const PageLoader = () => (
  <div className="min-h-screen bg-cream-white flex items-center justify-center">
    <div className="bg-surface-white px-6 py-4 rounded-full shadow-sm text-sm font-bold">
      Loading StudyMate AI...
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
    <ThemeProvider>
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
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
