import ProtectedRoute from "@/components/ProtectedRoute";
import LogoutButton from "@/components/LogoutButton";

export default function CandidateDashboard() {
  return (
    <ProtectedRoute allowedRoles={["candidate"]}>
        <h1>Candidate Dashboard</h1>
        <LogoutButton />
    </ProtectedRoute>
  )
}