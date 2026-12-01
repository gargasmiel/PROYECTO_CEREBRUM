import axiosClient from "./axiosClient";

export async function inciarSesion(correo, contrasena) {
    const respuesta = await axiosClient.post ('auht/login', {correo, contrasena});
    return respuesta.data;   
}

export async function obtenerPerfil() {
    const respuesta = await axiosClient.get ('/auth/perfil');
    return respuesta.data; 
    
}