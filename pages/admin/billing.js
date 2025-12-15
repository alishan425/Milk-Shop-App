import ProtectedRoute from '../../components/Auth/ProtectedRoute';
import MilkBillingSystem from '../../components/billing/MilkBillingSystem';
const BillingPage = () => {
  return (
    <ProtectedRoute role="ADMIN">
      <MilkBillingSystem />
    </ProtectedRoute>
  );
};

export default BillingPage;