import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import RutaProtegida from './components/RutaProtegida';
import AppLayout from './components/AppLayout';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegistroPage = lazy(() => import('./pages/RegistroPage'));
const PerfilPage = lazy(() => import('./pages/PerfilPage'));

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminMaterias = lazy(() => import('./pages/admin/AdminMaterias'));
const AdminUsuarios = lazy(() => import('./pages/admin/AdminUsuarios'));

const AcademiaDashboard = lazy(() => import('./pages/academia/AcademiaDashboard'));
const AcademiaProfesores = lazy(() => import('./pages/academia/AcademiaProfesores'));
const AcademiaEstudiantesMatriculas = lazy(() => import('./pages/academia/AcademiaEstudiantesMatriculas'));
const AcademiaContenidos = lazy(() => import('./pages/academia/AcademiaContenidos'));
const AcademiaReportes = lazy(() => import('./pages/academia/AcademiaReportes'));

const ProfesorDashboard = lazy(() => import('./pages/profesor/ProfesorDashboard'));
const ProfesorContenidos = lazy(() => import('./pages/profesor/ProfesorContenidos'));
const ProfesorSeguimiento = lazy(() => import('./pages/profesor/ProfesorSeguimiento'));

const EstudianteDashboard = lazy(() => import('./pages/estudiante/EstudianteDashboard'));
const EstudianteDiagnostico = lazy(() => import('./pages/estudiante/EstudianteDiagnostico'));
const EstudianteRuta = lazy(() => import('./pages/estudiante/EstudianteRuta'));
const EstudianteBiblioteca = lazy(() => import('./pages/estudiante/EstudianteBiblioteca'));
const EstudianteEvaluacion = lazy(() => import('./pages/estudiante/EstudianteEvaluacion'));
const EstudianteNotas = lazy(() => import('./pages/estudiante/EstudianteNotas'));
const EstudianteTienda = lazy(() => import('./pages/estudiante/EstudianteTienda'));

function CargandoModulo() {
  return (
    <div className="d-flex flex-column justify-content-center align-items-center py-5 text-muted gap-2">
      <div className="spinner-border text-primary" role="status"></div>
      <span className="small fw-semibold">Cargando módulo CEREBRUM...</span>
    </div>
  );
}

function ConLayout({ roles, children }) {
  return (
    <RutaProtegida rolesPermitidos={roles}>
      <AppLayout>{children}</AppLayout>
    </RutaProtegida>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<CargandoModulo />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/registro" element={<RegistroPage />} />
            <Route path="/perfil" element={<ConLayout roles={['admin', 'academia', 'profesor', 'estudiante']}><PerfilPage /></ConLayout>} />

            <Route path="/admin" element={<ConLayout roles={['admin']}><AdminDashboard /></ConLayout>} />
            <Route path="/admin/materias" element={<ConLayout roles={['admin']}><AdminMaterias /></ConLayout>} />
            <Route path="/admin/usuarios" element={<ConLayout roles={['admin']}><AdminUsuarios /></ConLayout>} />

            <Route path="/academia" element={<ConLayout roles={['academia']}><AcademiaDashboard /></ConLayout>} />
            <Route path="/academia/profesores" element={<ConLayout roles={['academia']}><AcademiaProfesores /></ConLayout>} />
            <Route path="/academia/estudiantes" element={<ConLayout roles={['academia']}><AcademiaEstudiantesMatriculas /></ConLayout>} />
            <Route path="/academia/contenidos" element={<ConLayout roles={['academia']}><AcademiaContenidos /></ConLayout>} />
            <Route path="/academia/reportes" element={<ConLayout roles={['academia']}><AcademiaReportes /></ConLayout>} />

            <Route path="/profesor" element={<ConLayout roles={['profesor']}><ProfesorDashboard /></ConLayout>} />
            <Route path="/profesor/contenidos" element={<ConLayout roles={['profesor']}><ProfesorContenidos /></ConLayout>} />
            <Route path="/profesor/seguimiento" element={<ConLayout roles={['profesor']}><ProfesorSeguimiento /></ConLayout>} />

            <Route path="/estudiante" element={<ConLayout roles={['estudiante']}><EstudianteDashboard /></ConLayout>} />
            <Route path="/estudiante/diagnostico" element={<ConLayout roles={['estudiante']}><EstudianteDiagnostico /></ConLayout>} />
            <Route path="/estudiante/ruta" element={<ConLayout roles={['estudiante']}><EstudianteRuta /></ConLayout>} />
            <Route path="/estudiante/biblioteca" element={<ConLayout roles={['estudiante']}><EstudianteBiblioteca /></ConLayout>} />
            <Route path="/estudiante/evaluacion/:tipo/:id" element={<ConLayout roles={['estudiante']}><EstudianteEvaluacion /></ConLayout>} />
            <Route path="/estudiante/notas" element={<ConLayout roles={['estudiante']}><EstudianteNotas /></ConLayout>} />
            <Route path="/estudiante/tienda" element={<ConLayout roles={['estudiante']}><EstudianteTienda /></ConLayout>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
