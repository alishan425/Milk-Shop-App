import ProtectedRoute from '../../components/Auth/ProtectedRoute';
import MilkTrackingSystem from '../../components/MilkTrackingSystem';

export default function MilkDeliveryPage() {
  return (
    <ProtectedRoute role="ADMIN">  {/* You can specify the required role here */}
      <div>
        {/* Your existing layout/components */}
        <MilkTrackingSystem />
      </div>
    </ProtectedRoute>
  );
}