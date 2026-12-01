/**
 * Barra superior del dashboard muestre el nombre del usuario 
 * logueado (viene de Auhtcontext) y un boton para cerrar sesion
 */
// hook para navegar programaticamente (sin que  el usuario haga click en un link)
import { useNavigate } from 'react-router-dom';
//hook para leer el usuario logueado y la funcion logout 
import { useAuth } from '../../context/useAuth.js';
// no recibe props toma todo lo que necesita del AuthContext
function Topbar(){
    //usuario datos de quien inicio sesion, logout borra la funcion
    const {usuario, cerrarSesion} = useAuth();
    //funcion para cambiar de url desde java script 
    const navigate = useNavigate();
    //al cerrar sesion el contexto /local storage y
    //mandamos a usuario de vuelta a la pantalla de login 
    function manejarLogout () {
        cerrarSesion();
        navigate('/login', {replace: true});
    }
    return(
        <nav className='navbar navbar-light bg-white border-botton px-4 py-3'>
            <span className='navbar-brand mb-0 h1 fs-6 text-muted'>Panel de Administracion</span>
            <div className='d-flex align-items-center gap-3'>
                <div className='text-end d-done d.sm-block'>
                    <div className='fw-semibold'>{usuario.nombre}</div>
                    <small className='text-muted text-capitabilize'>{usuario.rol}</small>
                </div>
                <button className='btn btn-outline-danger btn-sm d-flex align-items-center gap-1' onClick={manejarLogout}>
                    <i className='bi bi-box-arrow-right'></i>
                    salir
                </button>
            </div>
        </nav>
    );

}

export default Topbar;