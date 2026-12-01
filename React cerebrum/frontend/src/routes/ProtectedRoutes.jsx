import { Navigate, Outlet } from 'react-router-dom';
import {useAuth} from '../context/useAuth.js'
function ProtectedRoutes(){
 const { usuario } = useAuth();
  if(!usuario) {
        return <Navigate to="/login" replace />;
    }
     return <Outlet/>   
}
export default ProtectedRoutes;