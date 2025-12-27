import ProtectedRoute from '../../components/Auth/ProtectedRoute';
import CustomerAttendanceReport from '../../components/CustomerAttendanceReport/CustomerAttendanceReport';

export default function CustomerAttendanceReportPage() {
  return (
    <ProtectedRoute role="ADMIN"> {/* Adjust role as needed */}
      <div className="customer-attendance-report-page">
        <CustomerAttendanceReport />
      </div>
    </ProtectedRoute>
  );
}