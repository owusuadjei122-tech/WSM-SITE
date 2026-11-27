
import React from 'react';
import { HashRouter as Router, Navigate, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import AdminRoute from './components/AdminRoute';
import Home from './pages/Home';
import About from './pages/About';
import Beliefs from './pages/Beliefs';
import Sermons from './pages/Sermons';
import Leadership from './pages/Leadership';
import Give from './pages/Give';
import Contact from './pages/Contact';
import Services from './pages/Services';
import Events from './pages/Events';
import AdminEvents from './pages/AdminEvents';
import Login from './pages/Login';
import PlanYourVisit from './pages/PlanYourVisit';
import JoinUs from './pages/JoinUs';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import AdminHomepage from './pages/AdminHomepage';

const App: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/belief" element={<Beliefs />} />
          <Route path="/sermons" element={<Sermons />} />
          <Route path="/ourPastor" element={<Leadership />} />
          <Route path="/leadership" element={<Leadership />} />
          <Route path="/give" element={<Give />} />
          <Route path="/events" element={<Events />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/services" element={<Services />} />
          <Route path="/visit" element={<PlanYourVisit />} />
          <Route path="/connect" element={<JoinUs />} />
          <Route path="/plan-your-visit" element={<PlanYourVisit />} />
          <Route path="/join-us" element={<JoinUs />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="*"
            element={window.location.hash.includes('type=recovery') ? <Login /> : <Navigate to="/" replace />}
          />
          <Route path="/admin" element={<AdminRoute />}>
            <Route index element={<AdminEvents />} />
            <Route path="dashboard" element={<AdminEvents />} />
            <Route path="events" element={<AdminEvents />} />
            <Route path="cms" element={<AdminEvents />} />
            <Route path="csm" element={<AdminEvents />} />
            <Route path="content" element={<AdminHomepage />} />
          </Route>
          <Route path="/admin/events" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/cms" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/csm" element={<Navigate to="/admin/dashboard" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
