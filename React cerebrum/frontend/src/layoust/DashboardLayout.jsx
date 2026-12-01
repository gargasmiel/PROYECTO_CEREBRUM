import { Outlet } from 'react-router-dom';
import Sidebar from '../components/common/sidebar.jsx';
function DashBoardLayout(){
    return (
        <div className="d-flex">
            <Sidebar/>
            {/**flex-grow-1 hace que esta columna ocupe todo el espacio restante,
             * despues del ancho del sidebar*/}
             <div className="flex-grow-1 d-felx flex-column" style={{minHeight: "100vh", backgroundColor: "#f4f6f9"}}>
                <Topbar/>
                <main className="P-4">
                  {
                    /**Oulet renderiza la ruta hija dashboardhome, usuariospage, categoriapage... segun la url */
                  }
                  <Outlet/>
                </main>
            </div>
        </div>
    )
}
export default DashBoardLayout;