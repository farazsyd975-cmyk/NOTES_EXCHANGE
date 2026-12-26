import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { ExploreSubjectsPage } from './pages/ExploreSubjectsPage.jsx';
import { SemesterSelectionPage } from './pages/SemesterSelectionPage.jsx';
import { SubjectDetailsPage } from './pages/SubjectDetailsPage.jsx';
import { UnitDetailsPage } from './pages/UnitDetailsPage.jsx';
import { RequestPortalPage } from './pages/RequestPortalPage.jsx';
import { LeaderboardPage } from './pages/LeaderboardPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { AdminDatasetPage } from './pages/AdminDatasetPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/explore" element={<ExploreSubjectsPage />} />
        <Route path="/semesters" element={<SemesterSelectionPage />} />
        <Route path="/semesters/:semesterId" element={<SemesterSelectionPage />} />
        <Route path="/subjects/:subjectId" element={<SubjectDetailsPage />} />
        <Route path="/subjects/:subjectId/units/:unitId" element={<UnitDetailsPage />} />
        <Route path="/requests" element={<RequestPortalPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/:userId" element={<ProfilePage />} />
        <Route path="/admin/dataset" element={<AdminDatasetPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
