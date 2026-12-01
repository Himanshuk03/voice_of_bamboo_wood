import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function RoleRoute({ roles, children }) {
  const { user, initialized } = useSelector((s) => s.auth);

  if (!initialized) return <p>Loading...</p>;
  if (!user || !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}