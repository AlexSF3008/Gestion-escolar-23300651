// Importa el controlador 'mysql2' en su versión con soporte para Promesas (permite usar async/await)
const mysql = require('mysql2/promise');

// Lee el archivo oculto .env y carga sus variables dentro de process.env para proteger las credenciales
require('dotenv').config();

// Crea un "Pool" de conexiones (grupo de conexiones reutilizables en memoria para mejorar el rendimiento)
const db = mysql.createPool({
  host: process.env.DB_HOST,           // Dirección del servidor MySQL (ej. localhost)
  user: process.env.DB_USER,           // Usuario con permisos en la base de datos (ej. root)
  password: process.env.DB_PASSWORD,   // Contraseña del usuario
  database: process.env.DB_NAME,       // Nombre exacto de la base de datos a utilizar
  port : Number(process.env.DB_PORT)   // Puerto de conexión (ej. 3306). Number() convierte el texto a número
});

// Exporta el pool ya configurado para poder importarlo y usarlo en otros archivos del proyecto
module.exports = db;