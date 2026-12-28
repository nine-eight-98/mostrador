import { useState, useEffect, useRef } from "react";
import "./App.css";

const esDemo = import.meta.env.MODE === "demo";

const productosDemo = [
  { codigo: "001", nombre: "Lapicera Bic", precio: 1000, stock: 50 },
  { codigo: "002", nombre: "Cuaderno", precio: 2500, stock: 12 },
  { codigo: "003", nombre: "Plasticola", precio: 1000, stock: 15 },
  { codigo: "004", nombre: "Goma eva", precio: 1200, stock: 20 },
  { codigo: "005", nombre: "Afiche", precio: 1500, stock: 3 },
  { codigo: "006", nombre: "Silicona en barra", precio: 500, stock: 30 },
  { codigo: "007", nombre: "Fotocopia Blanco y negro", precio: 300, stock: 0, esServicio: true },
  { codigo: "008", nombre: "Fotocopia color", precio: 400, stock: 0, esServicio: true },
];

function leerMonto(texto) {
  const limpio = texto.trim();

  if (limpio.includes(",")) {
    return Number(limpio.replace(/\./g, "").replace(",", "."));
  }

  if (/^\d{1,3}(\.\d{3})+$/.test(limpio)) {
    return Number(limpio.replace(/\./g, ""));
  }

  return Number(limpio);
}

function productoValido(p) {
  return p !== null
    && typeof p.codigo === "string"
    && typeof p.nombre === "string"
    && typeof p.precio === "number"
    && typeof p.stock === "number";
}

function clienteValido(c) {
  return c !== null
    && typeof c.id === "string"
    && typeof c.nombre === "string"
}

function ventaValida(v) {
  return v !== null
    && typeof v.fecha === "string"
    && typeof v.total === "number"
    && (v.producto === undefined || Array.isArray(v.producto));
}

function pagoValido(p) {
  return p !== null
    && typeof p.clienteId === "string"
    && typeof p.monto === "number"
    && typeof p.fecha === "string";
}

function leerGuardado(clave, porDefecto) {
  const guardado = localStorage.getItem(clave);
  if (guardado === null) return porDefecto;

  try {
    return JSON.parse(guardado);
  } catch {
    localStorage.setItem(clave + "-danado", guardado);
    return porDefecto;
  }
}


function hayDanados() {
  const claves = ["productos", "ventas", "clientes", "pagos"];
  return claves.some(clave => localStorage.getItem(clave + "-danado") !== null);
}

function App() {
  // --- Estados ---
  const [productos, setProductos] = useState(() => leerGuardado("productos", esDemo ? productosDemo : []));
  const [ventas, setVentas] = useState(() => leerGuardado("ventas", []));
  const [clientes, setClientes] = useState(() => leerGuardado("clientes", []));
  const [pagos, setPagos] = useState(() => leerGuardado("pagos", []));

  const [carrito, setCarrito] = useState([]);
  const [pagaCon, setPagaCon] = useState("");
  const [medioPago, setMedioPago] = useState("efectivo")
  const [codigoEscaneado, setCodigoEscaneado] = useState("");
  const [busqueda, setBusqueda] = useState("")
  const [nombreCliente, setNombreCliente] = useState("")
  const [telefonoCliente, setTelefonoCliente] = useState("")
  const [clienteFiado, setClienteFiado] = useState("")
  const [clientePagando, setClientePagando] = useState(null)
  const [clienteAbierto, setClienteAbierto] = useState(null)
  const [montoPago, setMontoPago] = useState("")
  const [clienteTelefono, setClienteTelefono] = useState(null)
  const [telefonoNuevo, setTelefonoNuevo] = useState("")

  // Formulario para cargar productos nuevos
  const [nombre, setNombre] = useState("");
  const [codigoBarras, setCodigoBarras] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");
  const [esServicio, setEsServicio] = useState(false)
  const [error, setError] = useState("");
  const [editando, setEditando] = useState(null);
  const [errorCaja, setErrorCaja] = useState("")
  const [errorCobro, setErrorCobro] = useState("")
  const [pantalla, setPantalla] = useState("caja")
  const campoEscanearRef = useRef(null)

  // --- Guardar productos en localStorage cada vez que cambian ---
  useEffect(() => {
    localStorage.setItem("productos", JSON.stringify(productos));
  }, [productos]);

  useEffect(() => {
    localStorage.setItem("ventas", JSON.stringify(ventas));
  }, [ventas])

  useEffect(() => {
    localStorage.setItem("clientes", JSON.stringify(clientes));
  }, [clientes])

  useEffect(() => {
    localStorage.setItem("pagos", JSON.stringify(pagos));
  }, [pagos])

  useEffect(() => {
    if (!window.mostrador) return;
    if (hayDanados()) return;
    if (productos.length === 0 && ventas.length === 0 && clientes.length === 0) return;

    const datos = { productos, ventas, clientes, pagos };
    window.mostrador.guardarCopia(JSON.stringify(datos, null, 2));
  }, [productos, ventas, clientes, pagos])

  // --- Productos ---
  function cargarProducto() {
    if (nombre.trim() === "" || precio === "" || !esServicio && stock === "" || codigoBarras.trim() === "") {
      setError("Completá todos los campos");
      return;
    }

    const precioLeido = leerMonto(precio)

    if (isNaN(precioLeido) || precioLeido <= 0 || Number(stock) < 0) {
      setError("El precio debe ser mayor a 0 y el stock no puede ser negativo");
      return;

    }


    const repetido = productos.find(p => p.codigo.replace(/\s/g, "") === codigoBarras.replace(/\s/g, "") && p.codigo !== editando);

    if (repetido) {
      setError("Este código ya existe");
      return;
    }

    if (editando !== null) {
      setProductos(productos.map(p =>
        p.codigo === editando ? { ...p, nombre: nombre.trim(), precio: precioLeido, stock: Number(stock), codigo: codigoBarras.trim(), esServicio: esServicio } : p
      ));
      setCarrito(carrito.map(p => p.codigo === editando ? { ...p, nombre: nombre.trim(), precio: precioLeido, codigo: codigoBarras.trim(), cantidad: esServicio ? p.cantidad : Math.min(Number(stock), p.cantidad) } : p

      ).filter(p => p.cantidad > 0));

    } else {
      setProductos([
        ...productos,
        {

          codigo: codigoBarras.trim(),
          nombre: nombre.trim(),
          precio: precioLeido,
          stock: Number(stock),
          esServicio: esServicio

        },
      ]);
    }



    setNombre("");
    setPrecio("");
    setStock("");
    setError("");
    setEditando(null);
    setCodigoBarras("");
    setEsServicio(false)
  }



  function borrarProducto(codigo) {
    if (!confirm("¿Seguro que querés borrar este producto?")) return;

    setProductos(productos.filter(p => p.codigo !== codigo));
    setCarrito(carrito.filter(p => p.codigo !== codigo));
    if (codigo === editando) {
      cancelarEdicion()
    }
  }
  function cancelarEdicion() {
    setEditando(null);
    setCodigoBarras("");
    setStock("");
    setPrecio("");
    setNombre("");
    setError("");
    setEsServicio(false)

  }


  function empezarEdicion(producto) {
    setEditando(producto.codigo);
    setNombre(producto.nombre);
    setPrecio(String(producto.precio).replace(".", ","));
    setStock(producto.stock);
    setCodigoBarras(producto.codigo)
    setEsServicio(producto.esServicio === true);
    setPantalla("productos")
  }


  // --- Carrito ---
  function agregarAlCarrito(producto) {
    if (!producto.esServicio && producto.stock === 0) {
      setErrorCaja("Sin stock")
      return;
    }

    const yaEsta = carrito.find(p => p.codigo === producto.codigo);

    if (yaEsta) {
      if (!producto.esServicio && yaEsta.cantidad >= producto.stock) {
        setErrorCaja("Ya tiene todo el stock")
        return;
      }

      setCarrito(carrito.map(p =>
        p.codigo === producto.codigo ? { ...p, cantidad: p.cantidad + 1 } : p
      ));
    } else {
      setCarrito([
        ...carrito,
        { codigo: producto.codigo, nombre: producto.nombre, precio: producto.precio, cantidad: 1 },
      ]);
    }
    setErrorCaja("")

  }

  function agregarPorCodigo() {
    const codigo = codigoEscaneado.replace(/\s/g, "");
    setCodigoEscaneado("");
    const producto = productos.find(p => p.codigo.replace(/\s/g, "") === codigo);


    if (!producto) {
      setErrorCaja("Producto no encontrado");
      return;

    }
    agregarAlCarrito(producto);
  }


  function quitarDelCarrito(codigo) {
    setCarrito(carrito.filter(p => p.codigo !== codigo));
  }

  function restarUno(codigo) {
    const producto = carrito.find(p => p.codigo === codigo);

    if (producto.cantidad === 1) {
      quitarDelCarrito(codigo);
    } else {
      setCarrito(carrito.map(p =>
        p.codigo === codigo ? { ...p, cantidad: p.cantidad - 1 } : p
      ));
    }
  }

  // --- Cobro ---
  const total = carrito.reduce((acum, p) => acum + p.precio * p.cantidad, 0);
  const vuelto = leerMonto(pagaCon) - total;
  const hoy = new Date().toLocaleDateString("es-AR");
  const ventasDeHoy = ventas.filter(v => new Date(v.fecha).toLocaleDateString("es-AR") === hoy);
  const totalEfectivo = ventasDeHoy.filter(v => v.medioPago === "efectivo").reduce((acumular, v) => acumular + v.total, 0);
  const totalTransferencia = ventasDeHoy.filter(v => v.medioPago === "transferencia").reduce((acumular, v) => acumular + v.total, 0);
  const totalDelDia = totalEfectivo + totalTransferencia
  const totalFiado = ventasDeHoy.filter(v => v.medioPago === "fiado").reduce((acumular, v) => acumular + v.total, 0)
  const cobrosFiadoHoy = pagos.filter(v => new Date(v.fecha).toLocaleDateString("es-AR") === hoy).reduce((acumular, v) => acumular + v.monto, 0)


  function cobrar() {

    if (carrito.length === 0) {
      setErrorCobro("El carrito está vacío");
      return;
    }
    if (medioPago === "efectivo" && pagaCon === "") {
      setErrorCobro("Ingresa un monto")
      return;
    }
    if (medioPago === "efectivo" && (isNaN(vuelto) || vuelto < 0)) {
      setErrorCobro("Plata insuficiente")
      return;
    }
    if (medioPago === "fiado" && clienteFiado === "") {
      setErrorCobro("Elegí un cliente")
      return;
    }


    setProductos(productos.map(p => {
      const enCarrito = carrito.find(c => c.codigo === p.codigo);
      return !p.esServicio && enCarrito ? { ...p, stock: p.stock - enCarrito.cantidad } : p;
    }));

    const venta = {
      fecha: new Date().toISOString(),
      total: total,
      medioPago: medioPago,
      producto: carrito,
      clienteId: medioPago === "fiado" ? clienteFiado : null
    };
    setVentas([...ventas, venta])

    setCarrito([]);
    setPagaCon("");
    setErrorCobro("")
    setMedioPago("efectivo");
    setClienteFiado("");
    if (carrito.find(p => p.codigo === editando)) {
      cancelarEdicion("");
    }
    campoEscanearRef.current.focus();

  }
  function anularVenta(venta) {
    const cliente = clientes.find(c => c.id === venta.clienteId);
    if (cliente && calcularDeuda(cliente.id) < venta.total) {
      alert(`${cliente.nombre} ya pagó parte de su deuda. Anulá primero el pago.`);
      return;

    }

    if (!confirm("¿Seguro que querés anular esta venta?")) return;
    setVentas(ventas.filter(v => v.fecha !== venta.fecha));

    setProductos(productos.map(p => {
      const vendido = venta.producto && venta.producto.find(c => c.codigo === p.codigo);
      return !p.esServicio && vendido ? { ...p, stock: p.stock + vendido.cantidad } : p;
    }));


    if (venta.producto && venta.producto.find(p => p.codigo === editando)) {
      cancelarEdicion();
    }
  }
  // ---- Clientes -----
  function agregarCliente() {
    if (nombreCliente.trim() === "") {
      return;
    }
    setClientes([
      ...clientes,
      {
        id: Date.now().toString(),
        nombre: nombreCliente.trim(),
        telefono: telefonoCliente.replace(/\D/g, "")
      },
    ])
    setNombreCliente("");
    setTelefonoCliente("");
  }

  function buscarNombreCliente(id) {
    const cliente = clientes.find(c => c.id === id)
    if (!cliente) {
      return "Cliente borrado"
    }
    return cliente.nombre
  }

  function calcularDeuda(id) {
    const ventasDelCliente = ventas.filter(v => v.clienteId === id);

    const deuda = ventasDelCliente.reduce((acumular, v) => acumular + v.total, 0);
    const pagosDelCliente = pagos.filter(p => p.clienteId === id);
    const pagado = pagosDelCliente.reduce((acumular, p) => acumular + p.monto, 0);

    return deuda - pagado;

  }

  function registrarPago(id) {


    const monto = leerMonto(montoPago);

    if (isNaN(monto) || monto <= 0) {
      alert("Ingresá un monto válido");
      return;
    }

    if (monto > calcularDeuda(id)) {
      alert("El monto es mayor a la deuda, debe pagar: " + formatearPlata(calcularDeuda(id)));
      return;
    }

    setPagos([
      ...pagos,
      {
        clienteId: id,
        monto: monto,
        fecha: new Date().toISOString()
      }
    ]);
    setClientePagando(null);

  }

  function recordarDeuda(cliente) {
    const deuda = calcularDeuda(cliente.id);
    const mensaje = `Hola ${cliente.nombre}, te escribo porque debés un monto de: ${formatearPlata(deuda)}`;

    const numero = cliente.telefono.startsWith("54") ? cliente.telefono : "549" + cliente.telefono;
    const link = "https://wa.me/" + numero + "?text=" + encodeURIComponent(mensaje);
    window.open(link, "_blank");
  }


  function anularPago(pago) {
    if (!confirm("¿Seguro que querés anular este pago?")) return;
    setPagos(pagos.filter(p => p.fecha !== pago.fecha));
  }

  function borrarCliente(id) {
    if (calcularDeuda(id) > 0) {
      alert("No es posible borrar, debe pagar: " + formatearPlata(calcularDeuda(id)));
      return;
    }
    if (!confirm("¿Seguro que querés borrar este cliente?")) return;
    setClientes(clientes.filter(c => c.id !== id));
  }

  function editarTelefono(id) {
    setClientes(clientes.map(c => c.id === id ? { ...c, telefono: telefonoNuevo.replace(/\D/g, "") } : c))
    setClienteTelefono(null)
  }


  function formatearFecha(fecha) {
    return new Date(fecha).toLocaleString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
  }
  function formatearPlata(monto) {
    return "$" + monto.toLocaleString("es-AR")
  }


  // --- Copia de seguridad ---
  function exportarDatos() {
    const datos = {
      productos: productos,
      ventas: ventas,
      clientes: clientes,
      pagos: pagos
    };
    const texto = JSON.stringify(datos, null, 2);

    const archivo = new Blob([texto], { type: "application/json" });
    const url = URL.createObjectURL(archivo);

    const link = document.createElement("a");
    link.href = url;
    link.download = `mercadito-${hoy.replace(/\//g, "-")}.json`;
    link.click();

    URL.revokeObjectURL(url);
  }

  function importarDatos() {
    const selector = document.createElement("input");
    selector.type = "file";
    selector.accept = ".json";

    selector.onchange = async () => {
      const archivo = selector.files[0];
      const texto = await archivo.text();
      let datos;
      try {
        datos = JSON.parse(texto);
      } catch {
        alert("El archivo está dañado o no es una copia del mercadito");
        return;
      }

      if (!datos || !Array.isArray(datos.productos) || !Array.isArray(datos.ventas) || !Array.isArray(datos.clientes) || !Array.isArray(datos.pagos)) {
        alert("Este archivo no es una copia del mercadito");
        return;
      }


      if (!datos.productos.every(productoValido)) {
        alert("El archivo tiene productos incompletos. No se cambió nada.");
        return;
      }

      if (!datos.clientes.every(clienteValido)) {
        alert("El archivo tiene clientes incompletos. No se cambió nada.");
        return;
      }

      if (!datos.ventas.every(ventaValida)) {
        alert("El archivo tiene ventas incompletas. No se cambió nada.");
        return;
      }

      if (!datos.pagos.every(pagoValido)) {
        alert("El archivo tiene pagos incompletos. No se cambió nada.");
        return;
      }

      if (!confirm("Esto reemplaza todos los datos actuales. ¿Seguro que querés importar?")) return;

      ["productos", "ventas", "clientes", "pagos"].forEach(clave => {
        localStorage.removeItem(clave + "-danado");
      });

      setProductos(datos.productos);
      setVentas(datos.ventas);
      setClientes(datos.clientes);
      setPagos(datos.pagos);

      setCarrito([]);
      setClienteFiado("");
      cancelarEdicion();
    };
    selector.click();

  }

  // --- Pantalla ---
  return (
    <div className="app">

      <nav className="menu">
        <h1 className="titulo">
          <img src="./favicon.svg" alt="" width="36" height="36" />
          Mostrador
        </h1>
        <button
          className={pantalla === "caja" ? "activo" : ""}
          onClick={() => setPantalla("caja")}
        >
          Caja
        </button>
        <button
          className={pantalla === "productos" ? "activo" : ""}
          onClick={() => setPantalla("productos")}
        >
          Productos
        </button>
        <button
          className={pantalla === "clientes" ? "activo" : ""}
          onClick={() => setPantalla("clientes")}
        >
          Clientes
        </button>
        <button
          className={pantalla === "historial" ? "activo" : ""}
          onClick={() => setPantalla("historial")}
        >
          Historial
        </button>
        <button onClick={exportarDatos}>
          Exportar datos
        </button>
        <button onClick={importarDatos}>
          Importar datos
        </button>
        {hayDanados() && (
          <p className="aviso-demo">
            Se dañaron datos guardados. Importá la última copia, que está en Documentos, carpeta Mostrador.
          </p>
        )}
        {esDemo && (
          <p className="aviso-demo">
            Esto es una versión de prueba. Lo que cargues queda solo en tu navegador.
          </p>
        )}

      </nav>

      <main className={pantalla === "caja" || pantalla === "productos" ? "contenido dos-columnas" : "contenido"}>


        {/* ===== CAJA ===== */}
        {pantalla === "caja" && (

          <div className="seccion panel-caja">
            <p>
              Escanear código:{" "}
              <input
                type="text"
                autoFocus
                ref={campoEscanearRef}
                value={codigoEscaneado}
                onChange={e => setCodigoEscaneado(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Enter") agregarPorCodigo();
                }}
              />
            </p>
            {errorCaja !== "" && <p className="error">{errorCaja}</p>}

            <h2>Carrito</h2>
            {carrito.length === 0 && <p className="carrito-vacio">El carrito tiene 0 elementos</p>}
            <ul>
              {carrito.map(p => (
                <li key={p.codigo} className="fila-producto">
                  <span className="producto-info">
                    {p.nombre} x{p.cantidad} = {formatearPlata(p.precio * p.cantidad)}{" "}
                  </span>
                  <button onClick={() => restarUno(p.codigo)}>−</button>{" "}
                  <button className="btn-borrar" onClick={() => quitarDelCarrito(p.codigo)}>Quitar</button>
                </li>
              ))}
            </ul>

            <h2 className="total">
              <span>Total</span>
              <span className="total-numero">{formatearPlata(total)}</span>
            </h2>
            <div className="medios-pago">
              <button
                className={medioPago === "efectivo" ? "elegido" : ""}
                onClick={() => setMedioPago("efectivo")}
              >
                Efectivo
              </button>
              <button
                className={medioPago === "transferencia" ? "elegido" : ""}
                onClick={() => setMedioPago("transferencia")}
              >
                Transferencia
              </button>

              <button
                className={medioPago === "fiado" ? "elegido" : ""}
                onClick={() => setMedioPago("fiado")}
              >
                Fiado
              </button>
            </div>


            {medioPago === "efectivo" && (
              <>
                <p>
                  Paga con: ${" "}
                  <input type="text" value={pagaCon} onChange={e => setPagaCon(e.target.value)} />
                </p>
                {pagaCon !== "" && (
                  vuelto >= 0
                    ? <h2 className="vuelto">
                      <span>Tu vuelto es: </span>
                      <span> {formatearPlata(vuelto)}</span>
                    </h2>
                    : <p className="falta-dinero">Falta dinero</p>
                )}
              </>
            )}

            {medioPago === "fiado" && (
              <p>
                Cliente:{" "}
                <select value={clienteFiado} onChange={e => setClienteFiado(e.target.value)}>
                  <option value="">-- Elegí un cliente --</option>
                  {clientes.map(c => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </p>
            )}

            <button className="btn-cobrar" onClick={cobrar}>Cobrar</button>
            {errorCobro !== "" && <p className="error">{errorCobro}</p>}
          </div>
        )}

        {/* ===== PRODUCTOS ===== */}
        {(pantalla === "caja" || pantalla === "productos") && (


          <div className="seccion panel-productos">
            <div className="encabezado-seccion">
              <h2>Productos</h2>
              <input
                placeholder="Buscar producto..."
                type="text"
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
              />
            </div>
            <div className="lista-productos">
              <table className="tabla">
                <thead>
                  <tr>
                    {pantalla === "productos" && <th>Código</th>}
                    <th>Producto</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th></th>
                  </tr>

                </thead>

                <tbody>
                  {productos
                    .filter(p => p.nombre.toLowerCase().includes(busqueda.toLowerCase()))
                    .map(p => (

                      <tr key={p.codigo} className={p.esServicio ? "fila-servicio" : ""}>
                        {pantalla === "productos" && <td className="codigo">{p.codigo}</td>}
                        <td>{p.nombre}</td>
                        <td>{formatearPlata(p.precio)}</td>
                        <td>
                          <span className={!p.esServicio && p.stock <= 3 ? "stock-bajo" : ""}>
                            {p.esServicio ? "Servicio" : p.stock}
                          </span>
                        </td>
                        <td>
                          {pantalla === "caja" && (
                            <button onClick={() => agregarAlCarrito(p)}>Agregar</button>
                          )}
                          {pantalla === "productos" && (
                            <>
                              <button onClick={() => empezarEdicion(p)}>Editar</button> {" "}

                              <button className="btn-borrar" onClick={() => borrarProducto(p.codigo)}>Borrar</button>
                            </>
                          )}
                        </td>

                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===== CARGAR PRODUCTO ===== */}

        {pantalla === "productos" && (


          <div className="seccion formulario">
            <h2>{editando ? "Editar producto" : "Cargar producto"}</h2>
            <p>
              <span className="etiqueta">Código:</span>
              <input type="text" value={codigoBarras} onChange={e => setCodigoBarras(e.target.value)} />
            </p>
            <p>
              <span className="etiqueta">Nombre:</span>
              <input type="text" value={nombre} onChange={e => setNombre(e.target.value)} />
            </p>
            <p>
              <span className="etiqueta">Precio:</span>
              <input type="text" value={precio} onChange={e => setPrecio(e.target.value)} />
            </p>
            <p>
              <span className="etiqueta">Stock:</span>
              <input type="number" value={stock} onChange={e => setStock(e.target.value)} />
              <label>
                <input
                  type="checkbox"
                  checked={esServicio}
                  onChange={e => setEsServicio(e.target.checked)}
                />
                Es un servicio (sin stock)
              </label>
            </p>
            <button onClick={cargarProducto}>
              {editando !== null ? "Guardar cambios" : "Cargar producto"}
            </button>{" "}
            {editando !== null && (
              <button onClick={cancelarEdicion}>Cancelar</button>
            )}
            {error !== "" && <p className="error">{error}</p>}
          </div>
        )}

        {/* ===== CLIENTES ===== */}
        {pantalla === "clientes" && (
          <div className="seccion">
            <h2>Clientes</h2>
            <p>

              <input
                type="text"
                placeholder="Nombre del cliente"
                value={nombreCliente}
                onChange={e => setNombreCliente(e.target.value)}
              />{" "}

              <input
                type="tel"
                placeholder="Teléfono del cliente"
                value={telefonoCliente}
                onChange={e => setTelefonoCliente(e.target.value)}
              />{" "}
              <button onClick={agregarCliente}>Agregar cliente</button>

            </p>
            <ul>
              {clientes.map(c => (
                <li key={c.id} className="venta fila-producto">
                  <div className="producto-info">
                    <div className="cliente-datos">
                      <span className="cliente-nombre">{c.nombre}</span>
                      <span className="cliente-telefono">{c.telefono ? c.telefono : "Sin teléfono"}</span>
                      <span className={calcularDeuda(c.id) > 0 ? "con-deuda" : "sin-deuda"}>Debe {formatearPlata(calcularDeuda(c.id))}</span>
                      <button
                        className="btn-suave"
                        onClick={() => setClienteAbierto(clienteAbierto === c.id ? null : c.id)}
                      >
                        {clienteAbierto === c.id ? "Cerrar" : "Ver"}
                      </button>

                    </div>
                    {clienteAbierto === c.id && (
                      <>
                        <div className="cliente-acciones">
                          {c.telefono && calcularDeuda(c.id) > 0 && (
                            <button className="btn-suave" onClick={() => recordarDeuda(c)}>Recordar por WhatsApp</button>
                          )}
                          {clientePagando === c.id ? (
                            <>
                              <input
                                type="text"
                                placeholder="¿Cuánto paga?"
                                value={montoPago}
                                onChange={e => setMontoPago(e.target.value)}
                                autoFocus
                              />
                              <button onClick={() => registrarPago(c.id)}>Confirmar</button>
                              <button className="btn-suave" onClick={() => setClientePagando(null)}>Cancelar</button>
                            </>
                          ) : (
                            <button onClick={() => { setClientePagando(c.id); setMontoPago("") }}>Registrar pago</button>
                          )}
                          {clienteTelefono === c.id ? (
                            <>
                              <input
                                type="tel"
                                placeholder="Nuevo teléfono"
                                value={telefonoNuevo}
                                onChange={e => setTelefonoNuevo(e.target.value)}
                                autoFocus
                              />
                              <button onClick={() => editarTelefono(c.id)}>Guardar</button>
                              <button className="btn-suave" onClick={() => setClienteTelefono(null)}>Cancelar</button>
                            </>
                          ) : (
                            <button className="btn-suave" onClick={() => { setClienteTelefono(c.id); setTelefonoNuevo(c.telefono || "") }}>Editar teléfono</button>
                          )}

                          <button className="btn-peligro-suave" onClick={() => borrarCliente(c.id)}>Borrar cliente</button>
                        </div>
                        {pagos.filter(p => p.clienteId === c.id).map(p => (
                          <p key={p.fecha}>
                            Pagó {formatearPlata(p.monto)} - {formatearFecha(p.fecha)} {" "}
                            <button className="btn-peligro-suave btn-chico" onClick={() => anularPago(p)}>Anular pago</button>
                          </p>
                        ))}
                      </>
                    )}
                  </div>

                </li>

              ))}

            </ul>


          </div>
        )}

        {/* ===== HISTORIAL ===== */}
        {pantalla === "historial" && (
          <div className="seccion">
            <h2>Historial de Ventas</h2>
            <div className="resumen-totales">
              <div className="tarjeta-total destacada">
                <span className="tarjeta-titulo">Total del día</span>
                <span className="tarjeta-numero">{formatearPlata(totalDelDia)}</span>

              </div>
              <div className="tarjeta-total">
                <span className="tarjeta-titulo">Total efectivo</span>
                <span className="tarjeta-numero">{formatearPlata(totalEfectivo)}</span>
              </div>
              <div className="tarjeta-total">
                <span className="tarjeta-titulo">Total transferencia</span>
                <span className="tarjeta-numero">{formatearPlata(totalTransferencia)}</span>
              </div>
              <div className="tarjeta-total">
                <span className="tarjeta-titulo">Total fiado</span>
                <span className="tarjeta-numero">{formatearPlata(totalFiado)}</span>
              </div>
              <div className="tarjeta-total">
                <span className="tarjeta-titulo">Cobro de fiado</span>
                <span className="tarjeta-numero">{formatearPlata(cobrosFiadoHoy)}</span>
              </div>
            </div>

            <table className="tabla">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Productos</th>
                  <th>Medio de pago</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {[...ventas].reverse().map(v => (
                  <tr key={v.fecha}>
                    <td>{formatearFecha(v.fecha)}</td>
                    <td>{v.producto && v.producto.map(p => `${p.nombre} x${p.cantidad}`).join(", ")}</td>
                    <td>{v.medioPago}{v.clienteId && ` (${buscarNombreCliente(v.clienteId)})`}</td>
                    <td>{formatearPlata(v.total)}</td>
                    <td><button className="btn-borrar" onClick={() => anularVenta(v)}>Anular</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div >

  );

}


export default App; 