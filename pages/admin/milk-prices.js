import ProtectedRoute from '../../components/Auth/ProtectedRoute';
import MilkPriceManagement from '../../components/MilkPriceManagement/MilkPriceManagement';

export default function MilkPricesPage() {
  return (
    <ProtectedRoute role="ADMIN"> {/* Adjust role as needed */}
      <div className="milk-prices-page">
        <MilkPriceManagement />
      </div>
    </ProtectedRoute>
  );
}