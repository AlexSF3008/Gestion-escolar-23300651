// 1. Importa el modelo que contiene las consultas SQL hacia MySQL
const actividadModel = require('../models/actividadModel');

// Listas de valores permitidos para validar que no lleguen datos inventados
const PRIORIDADES_VALIDAS = ['Alta', 'Media', 'Baja'];
const ESTADOS_VALIDOS = ['Pendiente', 'En proceso', 'Completada'];

// =========================================================================
// FLUJO 1: LISTAR ACTIVIDADES (GET /actividades)
// =========================================================================
const listarActividades = async (req, res) => {
    try {
        // Llama exactamente a obtenerActividades() de tu actividadModel.js
        const actividades = await actividadModel.obtenerActividades();
        return res.status(200).json(actividades);
    } catch (error) {
        console.error('Error al listar actividades:', error);
        return res.status(500).json({ mensaje: 'Error interno al obtener las actividades.' });
    }
};

// =========================================================================
// FLUJO 2: REGISTRAR ACTIVIDAD (POST /actividades)
// =========================================================================
const registrarActividad = async (req, res) => {
    try {
        const { nombre, materia, prioridad } = req.body || {};

        // ROMBO DE VALIDACIÓN: ¿Son válidos los datos?
        if (
            typeof nombre !== 'string' || nombre.trim() === '' ||
            typeof materia !== 'string' || materia.trim() === '' ||
            !PRIORIDADES_VALIDAS.includes(prioridad)
        ) {
            return res.status(400).json({ mensaje: 'Favor de introducir datos válidos en todos los campos.' });
        }

        // Pasa los 3 parámetros separados tal como los espera registrarActividad() en tu modelo
        const nuevoId = await actividadModel.registrarActividad(
            nombre.trim(),
            materia.trim(),
            prioridad
        );

        return res.status(201).json({
            mensaje: 'Actividad registrada correctamente.',
            id: nuevoId
        });
    } catch (error) {
        console.error('Error al registrar actividad:', error);
        return res.status(500).json({ mensaje: 'Error interno al registrar la actividad.' });
    }
};

// =========================================================================
// FLUJO 3: EDITAR ACTIVIDAD (POST /actividades/editar)
// =========================================================================
const modificarActividad = async (req, res) => {
    try {
        // ESTILO EXAMEN: Extrae el id y los campos desde req.body
        const { id, nombre, materia, prioridad } = req.body || {};
        const idNumerico = Number(id);

        // ROMBO DE VALIDACIÓN: ¿ID y campos son válidos?
        if (
            !Number.isInteger(idNumerico) || idNumerico <= 0 ||
            typeof nombre !== 'string' || nombre.trim() === '' ||
            typeof materia !== 'string' || materia.trim() === '' ||
            !PRIORIDADES_VALIDAS.includes(prioridad)
        ) {
            return res.status(400).json({ mensaje: 'ID o datos inválidos para editar.' });
        }

        // Pasa los 4 parámetros separados tal como los espera modificarActividad() en tu modelo
        const filasAfectadas = await actividadModel.modificarActividad(
            idNumerico,
            nombre.trim(),
            materia.trim(),
            prioridad
        );

        if (filasAfectadas === 0) {
            return res.status(404).json({ mensaje: 'Actividad no encontrada.' });
        }

        return res.status(200).json({ mensaje: 'Actividad actualizada correctamente.' });
    } catch (error) {
        console.error('Error al modificar actividad:', error);
        return res.status(500).json({ mensaje: 'Error interno al actualizar la actividad.' });
    }
};

// =========================================================================
// FLUJO 4: CAMBIAR ESTADO (POST /actividades/estado)
// =========================================================================
const cambiarEstado = async (req, res) => {
    try {
        const { id, estado } = req.body || {};
        const idNumerico = Number(id);

        if (!Number.isInteger(idNumerico) || idNumerico <= 0 || !ESTADOS_VALIDOS.includes(estado)) {
            return res.status(400).json({ mensaje: 'ID o estado no válidos.' });
        }

        const filasAfectadas = await actividadModel.cambiarEstado(idNumerico, estado);

        if (filasAfectadas === 0) {
            return res.status(404).json({ mensaje: 'Actividad no encontrada.' });
        }

        return res.status(200).json({ mensaje: 'Estado actualizado correctamente.' });
    } catch (error) {
        console.error('Error al cambiar estado:', error);
        return res.status(500).json({ mensaje: 'Error interno al cambiar el estado.' });
    }
};

// =========================================================================
// FLUJO 5: ELIMINAR ACTIVIDAD (POST /actividades/eliminar)
// =========================================================================
const eliminarActividad = async (req, res) => {
    try {
        const { id } = req.body || {};
        const idNumerico = Number(id);

        if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
            return res.status(400).json({ mensaje: 'ID inválido para eliminar.' });
        }

        const filasAfectadas = await actividadModel.eliminarActividad(idNumerico);

        if (filasAfectadas === 0) {
            return res.status(404).json({ mensaje: 'Actividad no encontrada.' });
        }

        return res.status(200).json({ mensaje: 'Actividad eliminada correctamente.' });
    } catch (error) {
        console.error('Error al eliminar actividad:', error);
        return res.status(500).json({ mensaje: 'Error interno al eliminar la actividad.' });
    }
};

module.exports = {
    listarActividades,
    registrarActividad,
    modificarActividad,
    cambiarEstado,
    eliminarActividad
};