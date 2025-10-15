import { useEffect, useState } from "react";
import { Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { supabase } from "@/lib/supabase";

import Header from "@/components/Header";
import NotFound from "@/pages/NotFound";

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
import Form from "@/pages/student-services/Form" ;
import Gallery from "@/pages/Gallerypage";

// Student services (protected)
import DuplicateMarksheet from "@/pages/student-services/DuplicateMarksheet";
import TranscriptMarks from "@/pages/student-services/TranscriptMarks";
import Migration from "@/pages/student-services/Migration";
import ProvisionalCertificate from "@/pages/student-services/ProvisionalCertificate";
import ContinuationReadmissionExamForm from "@/pages/student-services/ContinuationReadmissionExamForm";
import BooksManuals from "@/pages/student-services/BooksManuals";
import OrdinancesAcademic from "@/pages/student-services/OrdinancesAcademic";
import StudentsConductDiscipline from "@/pages/student-services/StudentsConductDiscipline";
import ExamUnfairMeansRegulations from "@/pages/student-services/ExamUnfairMeansRegulations";
import Convocation from "@/pages/student-services/Convocation";
import PictureGallery from "@/pages/student-services/PictureGallery";

// School
import Faculty from "@/pages/faculty";
import SchoolExamination from "@/pages/school/schoolexamination";

// Auth + Dashboard
import Login from "@/pages/login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";

type Role = "student" | "teacher" | "admin";
type User = { loggedIn: boolean; username: string; role: Role };

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const queryClient = new QueryClient();

const ProtectedRoute = ({ user }: { user: User | null }) => {
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
};

const RoleRoute = ({ user, roles }: { user: User | null; roles: Role[] }) => {
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);

  // bootstrap auth from supabase
  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", data.session.user.id)
          .single();
        if (profile) {
          const payload = {
            loggedIn: true,
            username: profile.username,
            role: profile.role as Role,
          };
          localStorage.setItem("username", payload.username);
          localStorage.setItem("role", payload.role);
          setUser(payload);
        }
      } else {
        setUser(null);
      }
      setChecking(false);
    };
    init();

    const { data: sub } = supabase.auth.onAuthStateChange(
      async (_evt, session) => {
        if (!session?.user) {
          localStorage.removeItem("username");
          localStorage.removeItem("role");
          setUser(null);
          return;
        }
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();
        if (profile) {
          const payload = {
            loggedIn: true,
            username: profile.username,
            role: profile.role as Role,
          };
          localStorage.setItem("username", payload.username);
          localStorage.setItem("role", payload.role);
          setUser(payload);
        }
      }
    );

    return () => {
      sub.subscription?.unsubscribe();
    };
  }, []);

  // if (checking) return <div style={{ padding: 24 }}>Loading…</div>;

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <ScrollToTop />
        <Header user={user} setUser={setUser as any} />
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
          <Route path="/Form" element={<Form />}/>




          <Route path="/downloads" element={<Downloads />} />

          {/* Auth */}
          <Route path="/login" element={<Login setUser={setUser as any} />} />
          <Route path="/register" element={<Register />} />

          {/* Protected */}
          <Route element={<ProtectedRoute user={user} />}>
            <Route
              path="/student-services/duplicate-marksheet"
              element={<DuplicateMarksheet />}
            />
            <Route
              path="/student-services/transcript-marks"
              element={<TranscriptMarks />}
            />
            <Route path="/student-services/migration" element={<Migration />} />
            <Route
              path="/student-services/provisional-certificate"
              element={<ProvisionalCertificate />}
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
              path="/student-services/ordinances-academic"
              element={<OrdinancesAcademic />}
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
            <Route element={<RoleRoute user={user} roles={["admin"]} />}>
              <Route path="/faculty" element={<Faculty />} />
            </Route>

            {/* School */}
            <Route path="/school/examination" element={<SchoolExamination />} />

            {/* Dashboard */}
            <Route
              path="/dashboard"
              element={<Dashboard user={user!} setUser={setUser as any} />}
            />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
