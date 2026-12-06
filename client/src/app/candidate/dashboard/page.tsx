import ProtectedRoute from "@/components/ProtectedRoute";

export default function CandidateDashboard() {
  return (
    <ProtectedRoute allowedRoles={["candidate"]}>
        <h1>Candidate Dashboard</h1>
    </ProtectedRoute>
  )
}