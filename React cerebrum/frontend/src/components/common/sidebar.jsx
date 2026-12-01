const opcionesMenu = [
    {texto: 'inicio', ruta: '/dashboard', icono: 'bi-house-door', fin: true},
    {texto: 'usuarios', ruta: '/dashboard/usuarios', icono: 'bi-people'},
    {texto: 'materias', ruta: '/dashboard/categorias', icono: 'bi-tags'},
    {texto: 'temas', ruta: '/dashboard/subcategorias', icono: 'bi-diagram-3'},
    {texto: 'subtemas', ruta: '/dashboard/productos', icono: 'bi-boxes-seam'},
];
function Sidebar(){
    return(
        <aside className="bg-dark text-white d-flex flex-column p-3" style={{ width: '280px', minHeight: '100vh'}}>
            <div className="d-flex align-items-center gap-2 mb-4 px-2">
                <i className="bi bi-boxes fs-4"></i>
                <span className="fs-5 fw-semibold">Inventario React</span>
            </div>
            <nav className="nav nav-pills flex-column gap-1">
                {/**recorremos el arreglo en opciones menu y generamos un navLINKpor cada item */}
                {opcionesMenu.map((opcion)=> (
                    <NavLink
                    key={opcion.ruta}
                    to={opcion.ruta}
                    //end evita que //dashboard se marque activo en //realidad estamos en //dashboard//usuarios
                    end={opcion.fin}
                    //react-router-dom permite pasar una funcion al className,
                    //que recibe { isi active } para saber si esta ruta es la actual
                    className={({isActive}) => 
                        'nav-link d-flex align-items-center gap-2 text-white' + (isActive ? ' active bg-primary': '')            
                    }
                >
                    <i className={`bi ${opcion.icono}`}></i>
                    <span>{opcion.texto}</span>
                </NavLink>
                ))}
                
                
            </nav>
        </aside>
  );
}
 export default Sidebar;