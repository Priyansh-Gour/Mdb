import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { Role } from "@/types/auth.types";

import Header from "@/components/Header";
import NotFound from "@/pages/NotFound";
import ScrollToTop from "@/components/ScrollToTop";

// Public pages
import Index from "@/pages/Index";
import About from "@/pages/About";
import Academics from "@/pages/Academics";
import Admissions from "@/pages/Admissions";
import Facilities from "@/pages/school/Facilities";
import Events from "@/pages/Events";
import Contact from "@/pages/Contact";
import Downloads from "@/pages/Downloads";
import News from "@/components/News";
import Gallery from "@/pages/Gallerypage";

// Student services (protected)
import BooksManuals from "@/pages/student-services/BooksManuals";
import ContinuationReadmissionExamForm from "@/pages/student-services/ContinuationReadmissionExamForm";
import Convocation from "@/pages/student-services/Convocation";
import DuplicateMarksheet from "@/pages/student-services/DuplicateMarksheet";
import ExamUnfairMeansRegulations from "@/pages/student-services/ExamUnfairMeansRegulations";
import Form from "@/pages/student-services/Form";
import MiscApplicationForms from "@/pages/student-services/MiscApplicationForms";
import TranscriptMarks from "@/pages/student-services/TranscriptMarks";
import Migration from "@/pages/student-services/Migration";
import ProvisionalCertificate from "@/pages/student-services/ProvisionalCertificate";
import OrdinancesAcademic from "@/pages/student-services/OrdinancesAcademic";
import StudentsConductDiscipline from "@/pages/student-services/StudentsConductDiscipline";
import PictureGallery from "@/pages/student-services/PictureGallery";

// School
import Faculty from "@/pages/faculty";
import SchoolExamination from "@/pages/school/schoolexamination";

// Auth + Dashboard
import Login from "@/pages/login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";

const queryClient = new QueryClient();

// Protected route component
const ProtectedRoute = () => {
  const { user, initialized } = useAuth();

  if (!initialized) {
    // Show loading screen while checking auth
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          background:
            "linear-gradient(135deg, hsl(140 45% 25%), hsl(30 25% 35%))",
        }}
      >
        <div
          style={{
            padding: "2rem",
            borderRadius: 16,
            background: "rgba(255, 255, 255, 0.95)",
            boxShadow: "0 15px 35px rgba(0,0,0,0.2)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: "1.2rem",
              fontWeight: 600,
              color: "hsl(140 45% 25%)",
            }}
          >
            Loading...
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

// Role-based route component
const RoleRoute = ({ roles }: { roles: Role[] }) => {
  const { user, initialized } = useAuth();

  if (!initialized) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          background:
            "linear-gradient(135deg, hsl(140 45% 25%), hsl(30 25% 35%))",
        }}
      >
        <div
          style={{
            padding: "2rem",
            borderRadius: 16,
            background: "rgba(255, 255, 255, 0.95)",
            boxShadow: "0 15px 35px rgba(0,0,0,0.2)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: "1.2rem",
              fontWeight: 600,
              color: "hsl(140 45% 25%)",
            }}
          >
            Loading...
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Header />
      <Routes>
        {/* Public */}
        <Route path="/" element={<Index />} />
        <Route path="/about" element={<About />} />
        <Route path="/academics" element={<Academics />} />
        <Route path="/admissions" element={<Admissions />} />
        <Route path="/facilities" element={<Facilities />} />
        <Route path="/events" element={<Events />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/news" element={<News />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/downloads" element={<Downloads />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/student-services/duplicate-marksheet"
            element={<DuplicateMarksheet />}
          />
          <Route
            path="/student-services/transcript-marks"
            element={<TranscriptMarks />}
          />
          <Route path="/student-services/Form" element={<Form />} />
          <Route
            path="/student-services/ordinances-academic"
            element={<OrdinancesAcademic />}
          />
          <Route path="/student-services/migration" element={<Migration />} />
          <Route
            path="/student-services/provisional-certificate"
            element={<ProvisionalCertificate />}
          />
          <Route
            path="/student-services/misc-application-forms"
            element={<MiscApplicationForms />}
          />
          <Route
            path="/student-services/continuation-readmission-exam-form"
            element={<ContinuationReadmissionExamForm />}
          />
          <Route
            path="/student-services/books-manuals"
            element={<BooksManuals />}
          />
          <Route
            path="/student-services/students-conduct-discipline"
            element={<StudentsConductDiscipline />}
          />
          <Route
            path="/student-services/exam-unfair-means-regulations"
            element={<ExamUnfairMeansRegulations />}
          />
          <Route
            path="/student-services/convocation"
            element={<Convocation />}
          />
          <Route
            path="/student-services/picture-gallery"
            element={<PictureGallery />}
          />

          {/* Admin-only */}
          <Route element={<RoleRoute roles={["admin"]} />}>
            <Route path="/faculty" element={<Faculty />} />
          </Route>

          {/* School */}
          <Route path="/school/examination" element={<SchoolExamination />} />

          {/* Dashboard */}
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <AppRoutes />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
