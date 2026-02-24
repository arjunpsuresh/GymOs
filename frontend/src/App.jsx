import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";

import Home from "./pages/Home";
import Programs from "./pages/Programs";
import Classes from "./pages/Classes";
import Contact from "./pages/Contact";
import Login from "./components/Login";
import Register from "./components/Register";

import AdminDashboard from "./pages/AdminDashboard";
import StaffDashboard from "./pages/StaffDashboard";
import UserDashboard from "./pages/UserDashboard";
import Profile from "./pages/Profile";
import ProgramContent from "./pages/ProgramContent";
import ProtectedRoute from "./components/ProtectedRoute";
import Progress from "./pages/Progress";
import Notifications from "./pages/Notifications";
import FAQ from "./pages/FAQ";

/* Program Detail Pages */
import WeightLoss from "./pages/programs/WeightLoss";
import MuscleGain from "./pages/programs/MuscleGain";
import YogaWellness from "./pages/programs/YogaWellness";
import SeniorFitness from "./pages/programs/SeniorFitness";
import AthleticTraining from "./pages/programs/AthleticTraining";
import Transformation30 from "./pages/programs/Transformation30";
import BasicTraining from "./pages/programs/Basictraining";

/* Stripe Result Pages */
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentCancel from "./pages/PaymentCancel";

/* Enrollment Page */
import EnrollProgram from "./pages/EnrollProgram";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
function App() {
  return (
    <div style={styles.appContainer}>
      <ScrollToTop />
      <Navbar />
      <main style={styles.mainContent}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/programs" element={<Programs />} />
          <Route path="/classes" element={<Classes />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/enroll/:programName" element={<EnrollProgram />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:uid/:token" element={<ResetPassword />} />

          {/* Dashboards */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/staff"
            element={
              <ProtectedRoute allowedRole="STAFF">
                <StaffDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/user"
            element={
              <ProtectedRoute allowedRole="USER">
                <UserDashboard />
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

          {/* Program Pages */}
          <Route path="/programs/weight-loss" element={<WeightLoss />} />

          <Route path="/programs/muscle-gain" element={<MuscleGain />} />

          <Route path="/programs/yoga-wellness" element={<YogaWellness />} />

          <Route path="/programs/senior-fitness" element={<SeniorFitness />} />

          <Route path="/programs/athletic-training" element={<AthleticTraining />} />

          <Route path="/programs/transformation-30" element={<Transformation30 />} />

          <Route path="/programs/basic-training" element={<BasicTraining />} />

          {/* Stripe Payment Result Pages */}
          <Route
            path="/payment-success"
            element={
              <ProtectedRoute allowedRole="USER">
                <PaymentSuccess />
              </ProtectedRoute>
            }
          />

          <Route
            path="/payment-cancel"
            element={
              <ProtectedRoute allowedRole="USER">
                <PaymentCancel />
              </ProtectedRoute>
            }
          />
          <Route
            path="/program-content"
            element={
              <ProtectedRoute allowedRole="USER">
                <ProgramContent />
              </ProtectedRoute>
            }
          />
          <Route
            path="/progress"
            element={
              <ProtectedRoute allowedRole="USER">
                <Progress />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

const styles = {
  appContainer: {
    display: "flex",
    flexDirection: "column",
    minHeight: "100vh",
    width: "100%",
  },
  mainContent: {
    flex: 1,
  },
};

export default App;
