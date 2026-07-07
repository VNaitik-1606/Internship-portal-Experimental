import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Internships from './pages/Internships.jsx';
import InternshipDetail from './pages/InternshipDetail.jsx';
import PostInternship from './pages/PostInternship.jsx';
import EmployerInternships from './pages/EmployerInternships.jsx';
import ApplicantsList from './pages/ApplicantsList.jsx';
import MyApplications from './pages/MyApplications.jsx';
import SavedInternships from './pages/SavedInternships.jsx';
import Profile from './pages/Profile.jsx';
import ResumeChecker from './pages/ResumeChecker.jsx';
import NotFound from './pages/NotFound.jsx';

function App() {
  return (
    <div className="app-shell">
      <Toaster position="top-center" toastOptions={{ duration: 3500 }} />
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/internships" element={<Internships />} />
          <Route path="/internships/:id" element={<InternshipDetail />} />
          <Route path="/resume-checker" element={<ResumeChecker />} />

          <Route
            path="/post-internship"
            element={
              <ProtectedRoute roles={['employer', 'admin']}>
                <PostInternship />
              </ProtectedRoute>
            }
          />
          <Route
            path="/post-internship/:id"
            element={
              <ProtectedRoute roles={['employer', 'admin']}>
                <PostInternship />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employer/internships"
            element={
              <ProtectedRoute roles={['employer', 'admin']}>
                <EmployerInternships />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employer/internships/:id/applicants"
            element={
              <ProtectedRoute roles={['employer', 'admin']}>
                <ApplicantsList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/applications"
            element={
              <ProtectedRoute roles={['student']}>
                <MyApplications />
              </ProtectedRoute>
            }
          />
          <Route
            path="/saved"
            element={
              <ProtectedRoute roles={['student']}>
                <SavedInternships />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
