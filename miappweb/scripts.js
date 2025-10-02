// 👉 Función para cargar secciones dinámicamente
function cargarSeccion(nombre) {
  fetch(`secciones/${nombre}.html`)
    .then(res => res.text())
    .then(html => {
      document.getElementById('contenido').innerHTML = html;

      // Activar funciones específicas según la sección
      if (nombre === "contacto") activarFormulario();
      if (nombre === "mensajes") mostrarMensajes();
      if (nombre === "ventas") activarFormularioVenta();
      if (nombre === "historial") mostrarHistorialVentas();
      if (nombre === "inventario") activarFormularioInventario();
      if (nombre === "resumen") mostrarResumenVentas();
    })
    .catch(err => {
      document.getElementById('contenido').innerHTML = "<p>Error al cargar la sección.</p>";
    });
}

// 👉 Cargar la sección de inicio al abrir la página
window.onload = () => cargarSeccion('inicio');

// 👉 Función para activar el formulario de contacto
function activarFormulario() {
  const form = document.getElementById("formContacto");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      const nombre = document.getElementById("nombre").value;
      const correo = document.getElementById("correo").value;
      const mensaje = document.getElementById("mensaje").value;

      const datos = {
        nombre,
        correo,
        mensaje,
        fecha: new Date().toLocaleString()
      };

      localStorage.setItem("contacto", JSON.stringify(datos));

      document.getElementById("respuesta").innerHTML = `
        <p>Gracias, ${nombre}. Tu mensaje ha sido guardado.</p>
      `;

      form.reset();
    });
  }
}

// 👉 Función para mostrar los mensajes guardados
function mostrarMensajes() {
  const lista = document.getElementById("listaMensajes");
  const datos = localStorage.getItem("contacto");

  if (datos) {
    const mensaje = JSON.parse(datos);
    lista.innerHTML = `
      <p><strong>Nombre:</strong> ${mensaje.nombre}</p>
      <p><strong>Correo:</strong> ${mensaje.correo}</p>
      <p><strong>Mensaje:</strong> ${mensaje.mensaje}</p>
      <p><strong>Fecha:</strong> ${mensaje.fecha}</p>
    `;
  } else {
    lista.innerHTML = "<p>No hay mensajes guardados.</p>";
  }
}

// 👉 Función para activar el formulario de ventas y descontar stock
function activarFormularioVenta() {
  const form = document.getElementById("formVenta");
  if (form) {
    cargarSugerenciasDeInventario();form.addEventListener("submit", function (e) {
      e.preventDefault();

      const producto = document.getElementById("producto").value;
      const cantidad = parseInt(document.getElementById("cantidad").value);
      const precio = parseFloat(document.getElementById("precio").value);
      const total = cantidad * precio;

      const inventario = JSON.parse(localStorage.getItem("inventario")) || [];
      const item = inventario.find(p => p.nombre.toLowerCase() === producto.toLowerCase());

      if (!item) {
        document.getElementById("respuestaVenta").innerHTML = `<p>❌ El producto no está en el inventario.</p>`;
        return;
      }

      if (item.stock < cantidad) {
        document.getElementById("respuestaVenta").innerHTML = `<p>❌ Stock insuficiente. Solo hay ${item.stock} unidades disponibles.</p>`;
        return;
      }

      item.stock -= cantidad;
      localStorage.setItem("inventario", JSON.stringify(inventario));

      const venta = {
        producto,
        cantidad,
        precio,
        total,
        fecha: new Date().toLocaleString()
      };

      const ventasGuardadas = JSON.parse(localStorage.getItem("ventas")) || [];
      ventasGuardadas.push(venta);
      localStorage.setItem("ventas", JSON.stringify(ventasGuardadas));

      document.getElementById("respuestaVenta").innerHTML = `
        <p>✅ Venta registrada: ${cantidad} x ${producto} = S/${total.toFixed(2)}</p>
      `;

      form.reset();
    });
  }
}

function mostrarHistorialVentas() {
  const tabla = document.getElementById("tablaVentas");
  const ventas = JSON.parse(localStorage.getItem("ventas")) || [];

  if (ventas.length === 0) {
    tabla.innerHTML = `<tr><td colspan="5">No hay ventas registradas.</td></tr>`;
  } else {
    tabla.innerHTML = ventas.map(venta => `
      <tr>
        <td>${venta.producto}</td>
        <td>${venta.cantidad}</td>
        <td>${venta.precio.toFixed(2)}</td>
        <td>${venta.total.toFixed(2)}</td>
        <td>${venta.fecha}</td>
      </tr>
    `).join('');
  }

  // Activar botón de borrado
  const boton = document.getElementById("borrarHistorial");
  const mensaje = document.getElementById("mensajeBorrado");

  if (boton) {
    boton.addEventListener("click", () => {
      localStorage.removeItem("ventas");
      tabla.innerHTML = `<tr><td colspan="5">No hay ventas registradas.</td></tr>`;
      mensaje.innerHTML = `<p>✅ Historial de ventas borrado correctamente.</p>`;
    });
  }
}

// 👉 Función para activar el formulario de inventario
function activarFormularioInventario() {
  const form = document.getElementById("formInventario");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      const nombre = document.getElementById("nombreProducto").value;
      const stock = parseInt(document.getElementById("stock").value);

      const producto = { nombre, stock };

      const inventario = JSON.parse(localStorage.getItem("inventario")) || [];
      const existente = inventario.find(p => p.nombre.toLowerCase() === nombre.toLowerCase());

      if (existente) {
        existente.stock += stock;
      } else {
        inventario.push(producto);
      }

      localStorage.setItem("inventario", JSON.stringify(inventario));
      form.reset();
      mostrarInventario();
    });
  }

  mostrarInventario();
}

// 👉 Función para mostrar el inventario actual
function mostrarInventario() {
  const tabla = document.getElementById("tablaInventario");
  const inventario = JSON.parse(localStorage.getItem("inventario")) || [];

  if (inventario.length === 0) {
    tabla.innerHTML = `<tr><td colspan="2">No hay productos registrados.</td></tr>`;
    return;
  }

  tabla.innerHTML = inventario.map(p => `
    <tr>
      <td>${p.nombre}</td>
      <td>${p.stock}</td>
    </tr>
  `).join('');
}
function mostrarResumenVentas() {
  const contenedor = document.getElementById("resumenVentas");
  const ventas = JSON.parse(localStorage.getItem("ventas")) || [];

  if (ventas.length === 0) {
    contenedor.innerHTML = "<p>No hay ventas registradas.</p>";
    return;
  }

  let totalVendido = 0;
  let totalProductos = 0;
  const conteoPorProducto = {};

  ventas.forEach(v => {
    totalVendido += v.total;
    totalProductos += v.cantidad;

    const nombre = v.producto.toLowerCase();
    conteoPorProducto[nombre] = (conteoPorProducto[nombre] || 0) + v.cantidad;
  });

  // Encontrar el producto más vendido
  let productoTop = "";
  let cantidadTop = 0;
  for (const [producto, cantidad] of Object.entries(conteoPorProducto)) {
    if (cantidad > cantidadTop) {
      cantidadTop = cantidad;
      productoTop = producto;
    }
  }

  contenedor.innerHTML = `
    <p><strong>Total vendido:</strong> S/${totalVendido.toFixed(2)}</p>
    <p><strong>Total de productos vendidos:</strong> ${totalProductos}</p>
    <p><strong>Producto más vendido:</strong> ${productoTop} (${cantidadTop} unidades)</p>
  `;
}
function cargarSugerenciasDeInventario() {
  const lista = document.getElementById("sugerencias");
  if (!lista) return;

  const inventario = JSON.parse(localStorage.getItem("inventario")) || [];

  lista.innerHTML = inventario.map(p => `
    <option value="${p.nombre}">
  `).join('');
}   