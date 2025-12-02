// App_recetas.js - Validaciones y almacenamiento con prefijo 'inventario_'

function mostrarErrorCampo(input, mensaje) {
  input.classList.remove('is-valid');
  input.classList.add('is-invalid');
  const fb = input.parentElement.querySelector('.invalid-feedback');
  if (fb) fb.textContent = mensaje;
}

function marcarValido(input) {
  input.classList.remove('is-invalid');
  input.classList.add('is-valid');
  const fb = input.parentElement.querySelector('.invalid-feedback');
  if (fb) fb.textContent = '';
}

function limpiarErrores(form) {
  const invalids = form.querySelectorAll('.is-invalid');
  invalids.forEach(i => i.classList.remove('is-invalid'));
  const valids = form.querySelectorAll('.is-valid');
  valids.forEach(i => i.classList.remove('is-valid'));
}

function validarEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
}

function validarClave(clave) {
  // mínimo 8 caracteres, al menos una letra y un número
  const re = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
  return re.test(clave);
}

function calcularEdad(fechaIso) {
  if (!fechaIso) return 0;
  const hoy = new Date();
  const f = new Date(fechaIso);
  let edad = hoy.getFullYear() - f.getFullYear();
  const m = hoy.getMonth() - f.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < f.getDate())) edad--;
  return edad;
}

function validarCampoEnTiempoReal(input) {
  const id = input.id;
  const val = input.value;

  if (id === 'nombresR' || id === 'apellidosR') {
    if (!val.trim()) { mostrarErrorCampo(input, 'Campo obligatorio'); return false; }
    marcarValido(input); return true;
  }

  if (id === 'correoR' || id === 'correoLoginR') {
    if (!val.trim()) { mostrarErrorCampo(input, 'Correo obligatorio'); return false; }
    if (!validarEmail(val)) { mostrarErrorCampo(input, 'Correo inválido'); return false; }
    if (id === 'correoR') {
      const key = 'receta_usuario_' + val.toLowerCase();
      if (localStorage.getItem(key)) { mostrarErrorCampo(input, 'El correo ya está registrado'); return false; }
    }
    marcarValido(input); return true;
  }

  if (id === 'claveR') {
    if (!validarClave(val)) { mostrarErrorCampo(input, 'Clave inválida: mínimo 8 caracteres, al menos una letra y un número'); return false; }
    // si existe el campo confirmar, volver a validar su coincidencia
    const confirmar = document.getElementById('confirmarClaveR');
    if (confirmar && confirmar.value && confirmar.value !== val) {
      mostrarErrorCampo(confirmar, 'Las claves no coinciden');
    } else if (confirmar && confirmar.value === val) {
      marcarValido(confirmar);
    }
    marcarValido(input); return true;
  }

  if (id === 'claveLoginR') {
    if (!val.trim()) { mostrarErrorCampo(input, 'Clave obligatoria'); return false; }
    marcarValido(input); return true;
  }

  if (id === 'confirmarClaveR') {
    const clave = document.getElementById('claveR');
    if (!val) { mostrarErrorCampo(input, 'Confirma la clave'); return false; }
    if (clave && val !== clave.value) { mostrarErrorCampo(input, 'Las claves no coinciden'); return false; }
    marcarValido(input); return true;
  }

  if (id === 'fechaNacimientoR') {
    if (!val) { mostrarErrorCampo(input, 'Selecciona fecha'); return false; }
    const edad = calcularEdad(val);
    if (edad < 13) { mostrarErrorCampo(input, 'Debes tener al menos 13 años'); return false; }
    marcarValido(input); return true;
  }

  return true;
}

function registrarUsuarioInventario() {
  const form = document.querySelector('form');
  limpiarErrores(form);

  const nombres = document.getElementById('nombresR');
  const apellidos = document.getElementById('apellidosR');
  const correo = document.getElementById('correoR');
  const clave = document.getElementById('claveR');
  const confirmar = document.getElementById('confirmarClaveR');
  const fecha = document.getElementById('fechaNacimientoR');

  // Validar en tiempo real antes de enviar
  const campos = [nombres, apellidos, correo, clave, confirmar, fecha];
  for (const c of campos) {
    if (!validarCampoEnTiempoReal(c)) return; // si algún campo falla, detener
  }

  const key = 'inventario_usuario_' + correo.value.toLowerCase();
  if (localStorage.getItem(key)) {
    mostrarErrorCampo(correo, 'El correo ya está registrado');
    return;
  }

  const usuario = {
    nombres: nombres.value.trim(),
    apellidos: apellidos.value.trim(),
    correo: correo.value.toLowerCase(),
    clave: clave.value,
    fechaNacimiento: fecha.value
  };

  localStorage.setItem(key, JSON.stringify(usuario));
  localStorage.setItem('inventario_usuarioActual', usuario.correo);
  localStorage.setItem('inventario_registroNuevo', 'true');
  alert('Registro exitoso. ¡Bienvenido al Inventario de Productos!');
  window.location.href = 'inicio_recetas.html';
}

function iniciarSesionInventario() {
  const correo = document.getElementById('correoLoginR');
  const clave = document.getElementById('claveLoginR');
  const form = document.querySelector('form');
  limpiarErrores(form);

  if (!validarEmail(correo.value)) { mostrarErrorCampo(correo, 'Correo inválido'); return; }
  if (!clave.value) { mostrarErrorCampo(clave, 'Ingrese su contraseña'); return; }

  const key = 'inventario_usuario_' + correo.value.toLowerCase();
  const datos = localStorage.getItem(key);
  if (!datos) { mostrarErrorCampo(correo, 'Usuario no encontrado'); return; }
  const usuario = JSON.parse(datos);
  if (usuario.clave !== clave.value) { mostrarErrorCampo(clave, 'Contraseña incorrecta'); return; }

  localStorage.setItem('inventario_usuarioActual', usuario.correo);
  window.location.href = 'inicio_recetas.html';
}

// Configurar validación en tiempo real al cargar DOM
document.addEventListener('DOMContentLoaded', function() {
  const idsRegistro = ['nombresR','apellidosR','correoR','claveR','confirmarClaveR','fechaNacimientoR'];
  const idsLogin = ['correoLoginR','claveLoginR'];
  
  idsRegistro.concat(idsLogin).forEach(function(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', function() { validarCampoEnTiempoReal(el); });
    el.addEventListener('blur', function() { validarCampoEnTiempoReal(el); });
  });
});
