import ProtectedRoute from "@/components/ProtectedRoute";

export default function RecruiterDashboard() {
  return (
    <ProtectedRoute allowedRoles={["recruiter"]}>
        <h1>Recruiter Dashboard</h1>
    </ProtectedRoute>
  )
}