import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider }          from '@/context/AppContext';
import { Navbar }               from '@/components/Navbar';
import { Footer }               from '@/components/Footer';
import { ProtectedRoute }       from '@/components/ProtectedRoute';
import { ToastContainer }       from '@/components/ui/Toast';
import { LandingPage }          from '@/pages/LandingPage';
import { ExplorePage }          from '@/pages/ExplorePage';
import { ResourceDetailPage }   from '@/pages/ResourceDetailPage';
import { LendPage }             from '@/pages/LendPage';
import { RequestsPage }         from '@/pages/RequestsPage';
import { NeedPage }             from '@/pages/NeedPage';
import { LoginPage }            from '@/pages/LoginPage';
import { SignupPage }           from '@/pages/SignupPage';
import { ProfilePage }          from '@/pages/ProfilePage';
import { NotificationsPage }    from '@/pages/NotificationsPage';
import { ConversationsPage }    from '@/pages/ConversationsPage';
import { MessagesPage }         from '@/pages/MessagesPage';
import { DashboardPage }        from '@/pages/DashboardPage';

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pb-20 md:pb-0">{children}</main>
      <Footer />
    </div>
  );
}

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/"       element={<LandingPage />} />
          <Route path="/login"  element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* Explore + detail — public (no login needed to browse) */}
          <Route path="/explore"       element={<Layout><ExplorePage /></Layout>} />
          <Route path="/resource/:id"  element={<Layout><ResourceDetailPage /></Layout>} />

          {/* Convenience redirects */}
          <Route path="/how-it-works" element={<Navigate to="/#how-it-works" replace />} />
          <Route path="/messages"     element={<Navigate to="/conversations" replace />} />

          {/* Protected */}
          <Route path="/dashboard"     element={<ProtectedLayout><DashboardPage /></ProtectedLayout>} />
          <Route path="/lend"          element={<ProtectedLayout><LendPage /></ProtectedLayout>} />
          <Route path="/requests"      element={<ProtectedLayout><RequestsPage /></ProtectedLayout>} />
          <Route path="/need"          element={<ProtectedLayout><NeedPage /></ProtectedLayout>} />
          <Route path="/profile"       element={<ProtectedLayout><ProfilePage /></ProtectedLayout>} />
          <Route path="/notifications" element={<ProtectedLayout><NotificationsPage /></ProtectedLayout>} />
          <Route path="/conversations" element={<ProtectedLayout><ConversationsPage /></ProtectedLayout>} />
          <Route path="/messages/:id"  element={<ProtectedLayout><MessagesPage /></ProtectedLayout>} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
}
