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

const ProtectedRoute = ({
  user,
  checking,
}: {
  user: User | null;
  checking: boolean;
}) => {
  if (checking) return null; // Wait for auth check to complete
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
};

const RoleRoute = ({
  user,
  roles,
  checking,
}: {
  user: User | null;
  roles: Role[];
  checking: boolean;
}) => {
  if (checking) return null; // Wait for auth check to complete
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
      try {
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
      } catch (error) {
        console.error("Auth init error:", error);
        setUser(null);
      } finally {
        setChecking(false);
      }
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

  if (checking) {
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

          <Route path="/downloads" element={<Downloads />} />

          {/* Auth */}
          <Route path="/login" element={<Login setUser={setUser as any} />} />
          <Route path="/register" element={<Register />} />

          {/* Protected */}
          <Route element={<ProtectedRoute user={user} checking={checking} />}>
            <Route
              path="/student-services/duplicate-marksheet"
              element={<DuplicateMarksheet />}
            />
            <Route
              path="/student-services/transcript-marks"
              element={<TranscriptMarks />}
            />
            <Route
              path="/student-services/Form"
              element={<Form />}
            />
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
            <Route
              element={
                <RoleRoute user={user} roles={["admin"]} checking={checking} />
              }
            >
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
