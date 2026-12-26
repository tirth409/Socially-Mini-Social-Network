import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import RightSidebar from './components/RightSidebar';
import MobileNavigation from './components/MobileNavigation';
import ToastNotification from './components/ToastNotification';
import ConfirmModal from './components/ConfirmModal';
import Home from './pages/Home';
import Profile from './pages/Profile';
import Explore from './pages/Explore';
import Login from './pages/Login';
import Signup from './pages/Signup';
import NotFound from './pages/NotFound';

function AppShell({ children, showRightSidebar = true }) {
  return (
    <div className="app-shell">
      <Navbar />
      <div className={`app-layout ${showRightSidebar ? '' : 'app-layout--wide'}`}>
        <Sidebar />
        <main className="app-main">{children}</main>
        {showRightSidebar && <RightSidebar />}
      </div>
      <MobileNavigation />
    </div>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            <AppShell showRightSidebar>
              <Home />
            </AppShell>
          }
        />
        <Route
          path="/profile"
          element={
            <AppShell showRightSidebar={false}>
              <Profile />
            </AppShell>
          }
        />
        <Route
          path="/profile/:id"
          element={
            <AppShell showRightSidebar={false}>
              <Profile />
            </AppShell>
          }
        />
        <Route
          path="/explore"
          element={
            <AppShell showRightSidebar={false}>
              <Explore />
            </AppShell>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <ConfirmModal />
      <ToastNotification />
    </>
  );
}
