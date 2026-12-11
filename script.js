// =========================================================================
// 1. REFERENCIAS A LOS ELEMENTOS DEL DOM (index.html con Bootstrap 5)
// =========================================================================
const formActividad = document.getElementById('form-actividad');
const inputId = document.getElementById('actividad-id');
const inputNombre = document.getElementById('nombre');
const inputMateria = document.getElementById('materia');
const selectPrioridad = document.getElementById('prioridad');

const tituloFormulario = document.getElementById('titulo-formulario');
const btnGuardar = document.getElementById('btn-guardar');
const btnCancelar = document.getElementById('btn-cancelar');

const tablaActividades = document.getElementById('tabla-actividades');
const contadorActividades = document.getElementById('contador-actividades');
const mensajeAlerta = document.getElementById('mensaje-alerta');

// Variable local para guardar la lista descargada y poder buscar rápido al editar
let listaActividades = [];

// =========================================================================
// 2. ARRANQUE INICIAL: Se ejecuta en cuanto el navegador termina de cargar
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
    cargarActividades();
});

// =========================================================================
// 3. UTILIDADES DE INTERFAZ (Alertas de Bootstrap y limpieza del formulario)
// =========================================================================
function mostrarMensaje(texto, tipo = 'success') {
    // tipo puede ser 'success' (verde), 'danger' (rojo) o 'warning' (amarillo)
    mensajeAlerta.textContent = texto;
    mensajeAlerta.className = `alert alert-${tipo}`; // Quita d-none y aplica el color de Bootstrap

    // Oculta la alerta automáticamente después de 3.5 segundos
    setTimeout(() => {
        mensajeAlerta.className = 'alert d-none';
    }, 3500);
}

function limpiarFormulario() {
    // Vacía todos los inputs, incluido el campo oculto del ID
    formActividad.reset();
    inputId.value = '';

    // Regresa el formulario a modo "Nueva Actividad"
    tituloFormulario.textContent = 'Nueva Actividad';
    btnGuardar.textContent = 'Guardar Actividad';
    btnGuardar.classList.replace('btn-warning', 'btn-primary');
    btnCancelar.classList.add('d-none'); // Vuelve a ocultar el botón Cancelar
}

// Si el usuario da clic en "Cancelar Edición", reinicia el formulario
btnCancelar.addEventListener('click', limpiarFormulario);

// =========================================================================
// 4. FLUJO 1 (GET /actividades): Obtener actividades y dibujar la tabla
// =========================================================================
async function cargarActividades() {
    try {
        // Petición GET hacia app.js -> actividadRoutes -> Controller -> Model -> BD
        const respuesta = await fetch('/actividades');
        if (!respuesta.ok) throw new Error('No se pudieron cargar las actividades.');

        listaActividades = await respuesta.json();
        dibujarTabla(listaActividades);
    } catch (error) {
        console.error(error);
        mostrarMensaje('Error al conectar con el servidor.', 'danger');
    }
}

function dibujarTabla(actividades) {
    // Actualiza el badge contador de la tarjeta derecha
    contadorActividades.textContent = `${actividades.length} ${actividades.length === 1 ? 'actividad' : 'actividades'}`;

    // Si la BD está vacía, muestra un mensaje amigable en la tabla
    if (actividades.length === 0) {
        tablaActividades.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted py-4">
                    No hay actividades registradas. ¡Agrega la primera!
                </td>
            </tr>
        `;
        return;
    }

    // Limpia el tbody antes de volver a pintar las filas
    tablaActividades.innerHTML = '';

    actividades.forEach((act) => {
        // Asigna el color del badge de Bootstrap según la prioridad
        let colorBadge = 'bg-secondary';
        if (act.prioridad === 'Alta') colorBadge = 'bg-danger';
        if (act.prioridad === 'Media') colorBadge = 'bg-warning text-dark';
        if (act.prioridad === 'Baja') colorBadge = 'bg-info text-dark';

        // Tacha el texto si la actividad ya está Completada
        const estiloCompletada = act.estado === 'Completada' ? 'text-decoration-line-through text-muted' : 'fw-semibold';

        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td class="${estiloCompletada}">${act.nombre}</td>
            <td>${act.materia}</td>
            <td><span class="badge ${colorBadge}">${act.prioridad}</span></td>
            <td>
                <!-- FLUJO 4: Al cambiar este select se dispara cambiarEstado() -->
                <select class="form-select form-select-sm" onchange="cambiarEstado(${act.id}, this.value)">
                    <option value="Pendiente" ${act.estado === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                    <option value="En proceso" ${act.estado === 'En proceso' ? 'selected' : ''}>En proceso</option>
                    <option value="Completada" ${act.estado === 'Completada' ? 'selected' : ''}>Completada</option>
                </select>
            </td>
            <td class="text-end">
                <button class="btn btn-sm btn-outline-primary me-1" onclick="prepararEdicion(${act.id})">
                    Editar
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="eliminarActividad(${act.id})">
                    Eliminar
                </button>
            </td>
        `;
        tablaActividades.appendChild(fila);
    });
}

// =========================================================================
// 5. FLUJOS 2 Y 3: REGISTRAR (POST /actividades) Y EDITAR (POST /actividades/editar)
// =========================================================================
formActividad.addEventListener('submit', async (evento) => {
    // Evita que el navegador recargue la página al enviar el formulario
    evento.preventDefault();

    const id = inputId.value.trim();
    const nombre = inputNombre.value.trim();
    const materia = inputMateria.value.trim();
    const prioridad = selectPrioridad.value;

    // ROMBO DE VALIDACIÓN EN FRONTEND: ¿Todos los campos están llenos?
    if (!nombre || !materia || !prioridad) {
        mostrarMensaje('Favor de llenar todos los campos.', 'warning');
        return;
    }

    // Decide si es registro nuevo (id vacío) o edición (id con número)
    const esEdicion = id !== '';
    const url = esEdicion ? '/actividades/editar' : '/actividades';

    // Arma el paquete JSON; si es edición, incluye el id dentro del body (estilo examen)
    const datosEnviar = esEdicion
        ? { id: Number(id), nombre, materia, prioridad }
        : { nombre, materia, prioridad };

    try {
        // Manda petición POST hacia app.js -> Routes -> Controller -> Model -> BD
        const respuesta = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosEnviar)
        });

        const resultado = await respuesta.json();

        // Si el Controller devolvió 400 o 404, muestra el error en pantalla
        if (!respuesta.ok) {
            mostrarMensaje(resultado.mensaje || 'Error al procesar la solicitud.', 'danger');
            return;
        }

        // CIERRE DEL FLUJO: Recibe 201 (o 200), limpia formulario y actualiza la tabla
        mostrarMensaje(resultado.mensaje, 'success');
        limpiarFormulario();
        await cargarActividades();
    } catch (error) {
        console.error(error);
        mostrarMensaje('Error de conexión con el servidor.', 'danger');
    }
});

// =========================================================================
// 6. PREPARAR EDICIÓN: Sube los datos de la fila seleccionada al formulario
// =========================================================================
function prepararEdicion(id) {
    // Busca la actividad en la lista descargada
    const actividad = listaActividades.find((item) => item.id === id);
    if (!actividad) return;

    // Rellena los campos del formulario y guarda el ID en el input oculto
    inputId.value = actividad.id;
    inputNombre.value = actividad.nombre;
    inputMateria.value = actividad.materia;
    selectPrioridad.value = actividad.prioridad;

    // Cambia visualmente el formulario a modo "Editar"
    tituloFormulario.textContent = 'Editar Actividad';
    btnGuardar.textContent = 'Guardar Cambios';
    btnGuardar.classList.replace('btn-primary', 'btn-warning');
    btnCancelar.classList.remove('d-none');

    // Sube la vista suavemente hacia el formulario (útil en celulares)
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =========================================================================
// 7. FLUJO 4: CAMBIAR ESTADO (POST /actividades/estado)
// =========================================================================
async function cambiarEstado(id, nuevoEstado) {
    try {
        // Manda POST /actividades/estado con { id, estado } en el body
        const respuesta = await fetch('/actividades/estado', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: Number(id), estado: nuevoEstado })
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            mostrarMensaje(resultado.mensaje || 'No se pudo cambiar el estado.', 'danger');
            await cargarActividades(); // Revierte visualmente el select si falló
            return;
        }

        mostrarMensaje(resultado.mensaje, 'success');
        await cargarActividades();
    } catch (error) {
        console.error(error);
        mostrarMensaje('Error de conexión al cambiar estado.', 'danger');
    }
}

// =========================================================================
// 8. FLUJO 5: ELIMINAR ACTIVIDAD (POST /actividades/eliminar)
// =========================================================================
async function eliminarActividad(id) {
    // Confirmación nativa antes de borrar en la BD
    const confirmar = confirm('¿Estás seguro de que deseas eliminar esta actividad?');
    if (!confirmar) return;

    try {
        // Manda POST /actividades/eliminar con { id } en el body
        const respuesta = await fetch('/actividades/eliminar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: Number(id) })
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            mostrarMensaje(resultado.mensaje || 'No se pudo eliminar la actividad.', 'danger');
            return;
        }

        // Si justo estábamos editando esa actividad borrada, limpia el formulario
        if (Number(inputId.value) === id) {
            limpiarFormulario();
        }

        mostrarMensaje(resultado.mensaje, 'success');
        await cargarActividades();
    } catch (error) {
        console.error(error);
        mostrarMensaje('Error de conexión al eliminar.', 'danger');
    }
}