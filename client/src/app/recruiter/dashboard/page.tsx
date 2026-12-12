import ProtectedRoute from "@/components/ProtectedRoute";
import LogoutButton from "@/components/LogoutButton";

export default function RecruiterDashboard() {
  return (
    <ProtectedRoute allowedRoles={["recruiter"]}>
        <h1>Recruiter Dashboard</h1>
        <LogoutButton />
    </ProtectedRoute>
  )
}