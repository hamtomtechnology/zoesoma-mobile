import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import AppShell from "./components/AppShell";
import AccountPage from "./pages/AccountPage";
import DashboardPage from "./pages/DashboardPage";
import DataPage from "./pages/DataPage";
import StudentRecordsPage from "./pages/StudentRecordsPage";
import LoginPage from "./pages/LoginPage";
import ActivationPage from "./pages/ActivationPage";
import NotFoundPage from "./pages/NotFoundPage";
import PortalsPage from "./pages/PortalsPage";
import AdminResourcePage, {
  configs as adminConfigs,
} from "./pages/AdminResourcePage";
import MembershipCardsPage from "./pages/MembershipCardsPage";
import MemberCardPage from "./pages/MemberCardPage";
import AdminRecordDetailPage from "./pages/AdminRecordDetailPage";
import AdminRankManagementPage from "./pages/AdminRankManagementPage";
import AdminAssistedRegistrationPage from "./pages/AdminAssistedRegistrationPage";
import AdminReportsPage from "./pages/AdminReportsPage";
import AdminPromotionsPage from "./pages/AdminPromotionsPage";
import AdminClientCornerPage from "./pages/AdminClientCornerPage";
import AdminNetworkStructurePage from "./pages/AdminNetworkStructurePage";
import AdminEarningsPage from "./pages/AdminEarningsPage";
import AdminNewsPage from "./pages/AdminNewsPage";
import OnboardingPage from "./pages/OnboardingPage";
import RoleSelectPage from "./pages/RoleSelectPage";
import StartupSplash from "./pages/StartupSplash";
import MemberRegistrationPage from "./pages/MemberRegistrationPage";
import TeacherRegistrationPage from "./pages/TeacherRegistrationPage";
import TeacherPortalPage from "./pages/TeacherPortalPage";
import ExtraLessonsPage from "./pages/StudentExtraLessonsPageV2";
import LessonMessagesPage from "./pages/LessonMessagesPage";
import ConnectPage from "./pages/ConnectPage";
import ConnectEnhancedPage from "./pages/ConnectEnhancedPage";
import ConnectWhatsAppPage from "./pages/ConnectWhatsAppPage";
import AdminSupportPage from "./pages/AdminSupportPage";
import AdminSupportEnhancedPage from "./pages/AdminSupportEnhancedPage";
import AdminTeachersPage from "./pages/AdminTeachersPage";
import AdminSubscriptionPage from "./pages/AdminSubscriptionPage";
import ClientSubscriptionPage from "./pages/ClientSubscriptionPage";
import ClientProjectsPage from "./pages/ClientProjectsPage";
import { useAuthStore } from "./store/authStore";
import { checkForPlayUpdate } from "./services/appUpdate";

function ProtectedRoutes() {
  const { user } = useAuthStore();
  const restrictedClient = user?.role === "client" && user.subscription_restricted;
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<ProtectedHome />} />
        <Route path="login" element={<Navigate to="/" replace />} />
        <Route path="portals" element={<PortalsPage />} />
        <Route path="network" element={<DataPage type="network" />} />
        <Route path="earnings" element={<DataPage type="earnings" />} />
        <Route path="clients" element={<DataPage type="clients" />} />
        <Route path="members" element={<DataPage type="members" />} />
        <Route path="progress" element={<DataPage type="progress" />} />
        <Route path="promotions" element={<DataPage type="promotions" />} />
        <Route
          path="register-client"
          element={<MemberRegistrationPage type="client" />}
        />
        <Route
          path="register-member"
          element={<MemberRegistrationPage type="member" />}
        />
        <Route
          path="projects"
          element={restrictedClient ? <Navigate to="/notifications" replace /> : <ClientProjectsPage />}
        />
        <Route path="subscription" element={<ClientSubscriptionPage />} />
        <Route
          path="student-projects"
          element={<StudentRecordsPage section="projects" />}
        />
        <Route
          path="student-cycles"
          element={<StudentRecordsPage section="cycles" />}
        />
        <Route
          path="student-finance"
          element={<StudentRecordsPage section="finance" />}
        />
        <Route
          path="student-tuition"
          element={<StudentRecordsPage section="tuition" />}
        />
        <Route
          path="student-academic"
          element={<StudentRecordsPage section="academic" />}
        />
        <Route path="shop" element={<DataPage type="shop" />} />
        <Route path="account" element={<AccountPage />} />
        <Route path="profile" element={<AccountPage />} />
        <Route path="my-profile" element={<AccountPage />} />
        <Route path="settings" element={<AccountPage />} />
        <Route path="teacher-dashboard" element={<TeacherPortalPage section="dashboard" />} />
        <Route path="teacher-profile" element={<TeacherPortalPage section="profile" />} />
        <Route path="teacher-requests" element={<TeacherPortalPage section="requests" />} />
        <Route path="teacher-reviews" element={<TeacherPortalPage section="reviews" />} />
        <Route path="extra-lessons" element={<ExtraLessonsPage />} />
        <Route path="messages" element={<LessonMessagesPage />} />
        <Route path="teacher-messages" element={<LessonMessagesPage />} />
        <Route path="connect" element={<ConnectWhatsAppPage />} />
        <Route path="admin-support" element={<AdminSupportEnhancedPage />} />
        <Route
          path="notifications"
          element={<DataPage type="notifications" />}
        />
        <Route path="membership-card" element={<MemberCardPage />} />
        <Route path="admin-cards" element={<MembershipCardsPage />} />
        <Route
          path="admin-rank-management"
          element={<AdminRankManagementPage />}
        />
        <Route path="admin-promotions" element={<AdminPromotionsPage />} />
        <Route
          path="admin-network-structure"
          element={<AdminNetworkStructurePage />}
        />
        <Route path="admin-earnings" element={<AdminEarningsPage />} />
        <Route path="admin-subscriptions" element={<AdminSubscriptionPage />} />
        <Route
          path="admin-assisted-registrations"
          element={<AdminAssistedRegistrationPage />}
        />
        <Route path="admin-reports" element={<AdminReportsPage />} />
        <Route path="admin-projects" element={<AdminClientCornerPage />} />
        <Route
          path="admin-student-projects"
          element={<AdminClientCornerPage category="student" />}
        />
        <Route path="admin-news" element={<AdminNewsPage />} />
        <Route path="admin-teachers" element={<AdminTeachersPage />} />
        <Route
          path="admin-notifications"
          element={<DataPage type="notifications" />}
        />
        <Route
          path="admin-members/:recordId"
          element={<AdminRecordDetailPage type="admin-members" />}
        />
        <Route
          path="admin-clients/:recordId"
          element={<AdminRecordDetailPage type="admin-clients" />}
        />
        <Route
          path="admin-member-applications/:recordId"
          element={<AdminRecordDetailPage type="admin-member-applications" />}
        />
        {Object.keys(adminConfigs)
          .filter(
            (type) =>
              ![
                "admin-cards",
                "admin-rank-management",
                "admin-promotions",
                "admin-network-structure",
                "admin-earnings",
                "admin-assisted-registrations",
                "admin-reports",
                "admin-projects",
                "admin-student-projects",
                "admin-news",
                "admin-notifications",
              ].includes(type)
          )
          .map((type) => (
            <Route
              key={type}
              path={type}
              element={<AdminResourcePage type={type} />}
            />
          ))}
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

function ProtectedHome() {
  const { user } = useAuthStore();
  if (user?.role === "client" && user.subscription_restricted) {
    return <Navigate to="/notifications" replace />;
  }
  if (user?.role === "teacher") return <Navigate to="/teacher-dashboard" replace />;
  return <DashboardPage />;
}

function InitialOnboardingPage() {
  const navigate = useNavigate();
  return (
    <OnboardingPage
      onComplete={() => navigate("/role-select", { replace: true })}
    />
  );
}

function ReplayOnboardingPage() {
  return <InitialOnboardingPage />;
}

export default function App() {
  const { user, ready, hydrate } = useAuthStore();
  const [introReady, setIntroReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    hydrate().then(() => {
      if (!mounted) return;
      window.setTimeout(() => mounted && setIntroReady(true), 950);
    });
    return () => {
      mounted = false;
    };
  }, [hydrate]);
  useEffect(() => {
    if (ready && introReady) checkForPlayUpdate();
  }, [ready, introReady]);
  if (!ready || !introReady) return <StartupSplash />;
  if (user) return <ProtectedRoutes />;
  return (
    <Routes>
      <Route path="/" element={<InitialOnboardingPage />} />
      <Route path="/onboarding" element={<ReplayOnboardingPage />} />
      <Route path="/role-select" element={<RoleSelectPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/activate" element={<ActivationPage />} />
      <Route path="/register-teacher" element={<TeacherRegistrationPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
