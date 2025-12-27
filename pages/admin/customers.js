import ProtectedRoute from '../../components/Auth/ProtectedRoute';
import CustomerManagement from '../../components/CustomerManagement/CustomerManagement';

export default function CustomersPage() {
  return (
    <ProtectedRoute role="ADMIN"> {/* Adjust role as needed */}
      <div className="customers-page">
        <CustomerManagement />
      </div>
    </ProtectedRoute>
  );
}