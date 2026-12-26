import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar.jsx';
import { Footer } from './Footer.jsx';
import { ToastContainer } from '../ui/Toast.jsx';
import { ResourcePreviewModal } from '../modals/ResourcePreviewModal.jsx';
import { UploadResourceModal } from '../modals/UploadResourceModal.jsx';
import { CreateSubjectModal } from '../modals/CreateSubjectModal.jsx';
import { CreateCourseModal } from '../modals/CreateCourseModal.jsx';
import { SubmitNotesModal } from '../modals/SubmitNotesModal.jsx';

export function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ResourcePreviewModal />
      <UploadResourceModal />
      <CreateSubjectModal />
      <CreateCourseModal />
      <SubmitNotesModal />
      <ToastContainer />
    </div>
  );
}
