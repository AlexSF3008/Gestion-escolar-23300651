// 1. Importa Express para poder crear el enrutador
const express = require('express');

// 2. Crea una instancia de Router (mini-aplicación para agrupar nuestras rutas)
const router = express.Router();

// 3. Importa el controlador donde viven las validaciones y la lógica de negocio
const actividadesController = require('../controllers/actividadesController');

//RUTAS

// FLUJO 1 (Inicio): Cargar todas las actividades
// Cuando script.js ejecuta cargarActividades() (GET /actividades) -> va a listarActividades
router.get('/actividades', actividadesController.listarActividades);

// FLUJO 2 (Registrar): Guardar una actividad nueva
// Cuando script.js manda POST /actividades con { nombre, materia, prioridad } -> va a registrarActividad
router.post('/actividades', actividadesController.registrarActividad);

// FLUJO 3 (Editar): Actualizar los datos de una actividad existente
// Cuando script.js manda POST /actividades/editar con { id, nombre, materia, prioridad } -> va a modificarActividad
router.post('/actividades/editar', actividadesController.modificarActividad);

// FLUJO 4 (Cambiar Estado): Actualizar solo el estado desde el <select> de la tabla
// Cuando script.js manda POST /actividades/estado con { id, estado } -> va a cambiarEstado
router.post('/actividades/estado', actividadesController.cambiarEstado);

// FLUJO 5 (Eliminar): Borrar una actividad de la base de datos
// Cuando script.js manda POST /actividades/eliminar con { id } -> va a eliminarActividad
router.post('/actividades/eliminar', actividadesController.eliminarActividad);

// 4. Exporta el router para que app.js pueda conectarlo con app.use('/', actividadRoutes)
module.exports = router;