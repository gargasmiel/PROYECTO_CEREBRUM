const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const authRoutes = require('./routes/authroutes');
const adminRoutes = require('./routes/adminRoutes');
const academiaRoutes = require('./routes/academiaRoutes');
const contenidoRoutes = require('./routes/contenidoRoutes');
const estudianteRoutes = require('./routes/estudianteRoutes');

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'API CEREBRUM v3.0 en funcionamiento' });
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/academia', academiaRoutes);
app.use('/api/contenido', contenidoRoutes);
app.use('/api/estudiante', estudianteRoutes);

app.use((req, res) => {
<<<<<<< HEAD
  res.status(404).json({ message: "el servidor esta en funcionamiento" });
=======
  res.status(404).json({ mensaje: 'Ruta no encontrada en el servidor CEREBRUM.' });
>>>>>>> 758b0fd877cbe4a710b4b448799d397ab7ec41ce
});

app.use((err, req, res, next) => {
  console.error('Error no controlado:', err);
  res.status(500).json({ mensaje: 'Error interno del servidor.' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Servidor CEREBRUM v3.0 corriendo en http://localhost:${PORT}`);
});
