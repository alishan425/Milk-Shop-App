// import BatchCustomerReports from '../../components/BatchCustomerAttendanceReport';

// export default function BatchReportsPage() {
//   return (
//     <div className="batch-reports-page">
//       <BatchCustomerReports />
//     </div>
//   );
// }



import ProtectedRoute from '../../components/Auth/ProtectedRoute';
import BatchCustomerReports from '../../components/BatchCustomerAttendanceReport';

export default function BatchReportsPage() {
  return (
    <ProtectedRoute role="ADMIN">
      <div className="batch-reports-page">
        <BatchCustomerReports />
      </div>
    </ProtectedRoute>
  );
}