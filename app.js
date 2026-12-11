// Importa el framework Express para crear y configurar el servidor web
const express = require('express');

// Importa el módulo nativo 'path' de Node.js para construir rutas de carpetas sin errores entre Windows/Linux/Mac
const path = require('path');

// Importa el archivo de rutas donde definí los endpoints (/actividades, etc.)
const actividadRoutes = require('./routes/actividadRoutes');

// Inicializa la aplicación principal de Express
const app = express();

// Permite que el servidor entienda y convierta automáticamente los datos JSON que envía el frontend en req.body
app.use(express.json());

// Convierte toda la carpeta 'Frontend' en pública/estática para que el navegador pueda cargar sus archivos CSS, JS e imágenes
// __dirname es la ruta absoluta de la carpeta actual donde vive este archivo
app.use(express.static(path.join(__dirname, '../Frontend')));

// --- RUTAS ---

// Ruta principal ('/'): Cuando alguien entra a http://localhost:3000, le envía la página HTML inicial
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../Frontend/HTML/index.html'));
});

// Conecta todas las rutas importadas desde actividadRoutes para que respondan a partir de la raíz ('/')
app.use('/', actividadRoutes);

// --- ENCENDIDO DEL SERVIDOR ---

// Pone el servidor a escuchar peticiones HTTP en el puerto 3000
app.listen(3000, () => {
    console.log('Servidor ejecutandose en el puerto 3000');
});