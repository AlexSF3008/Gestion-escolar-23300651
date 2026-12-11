// Importa el pool de conexiones a MySQL configurado en el archivo anterior
const db = require ('../config/database');

// CREATE: Inserta una nueva actividad en la tabla
async function registrarActividad(nombre, materia, prioridad) {
    // Los signos '?' son marcadores de posición que evitan ataques de Inyección SQL
    const sql = 'INSERT INTO actividades (nombre, materia, prioridad) VALUES (?, ?, ?)';

    // Ejecuta la consulta pasando los valores en orden y extrae el primer elemento del resultado
    const [resultado] = await db.execute(sql, [nombre, materia, prioridad]);
    
    // Devuelve el ID autoincremental que MySQL le asignó al nuevo registro
    return resultado.insertId;
}

// READ: Obtiene todas las actividades guardadas
async function obtenerActividades() {
    // Selecciona todas las columnas ordenando de la más reciente a la más antigua (DESC)
    const sql = 'SELECT * FROM actividades ORDER BY id DESC';

    // Ejecuta la consulta y extrae el arreglo de registros encontrados
    const [filas] = await db.execute(sql);
    
    // Devuelve la lista de actividades en formato de arreglo de objetos
    return filas;
}

// UPDATE (Completo): Modifica los datos principales de una actividad específica
async function modificarActividad(id, nombre, materia, prioridad) {
    const sql = 'UPDATE actividades SET nombre = ?, materia = ?, prioridad = ? WHERE id = ?';
    
    // El orden del arreglo debe coincidir exactamente con la aparición de cada '?'
    const [resultado] = await db.execute(sql, [nombre, materia, prioridad, id]);
    
    // Devuelve cuántas filas fueron modificadas (1 si existía el ID, 0 si no se encontró)
    return resultado.affectedRows;
}

// UPDATE (Parcial): Actualiza únicamente el estado de una actividad (Pendiente, En proceso, Completada)
async function cambiarEstado(id, estado) {
    const sql = 'UPDATE actividades SET estado = ? WHERE id = ?';
    const [resultado] = await db.execute(sql, [estado, id]);
    
    // Devuelve 1 si se actualizó correctamente o 0 si el ID no existe
    return resultado.affectedRows;
}

// DELETE: Elimina permanentemente una actividad según su ID
async function eliminarActividad(id) {
    const sql = 'DELETE FROM actividades WHERE id = ?';
    const [resultado] = await db.execute(sql, [id]);
    
    // Devuelve 1 si se borró el registro o 0 si no existía
    return resultado.affectedRows;
}

// Exporta todas las funciones para que puedan ser utilizadas por los controladores/rutas
module.exports = {
    registrarActividad,
    obtenerActividades,
    modificarActividad,
    cambiarEstado,
    eliminarActividad
};