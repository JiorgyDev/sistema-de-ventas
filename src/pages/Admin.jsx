import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { tiempoTranscurrido } from "../lib/timeHelper";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

function Admin() {
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [autenticado, setAutenticado] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [mostrarHistorial, setMostrarHistorial] = useState(true);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarModalProducto, setMostrarModalProducto] = useState(false);
  const [busquedaProducto, setBusquedaProducto] = useState("");
  const [resultadosBusqueda, setResultadosBusqueda] = useState([]);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [nuevoProducto, setNuevoProducto] = useState({
    marca: "", modelo: "", calidad: "", precio: "", stock: "", sucursal: "La Paz", imagen: ""
  });
  const [modoFormulario, setModoFormulario] = useState("buscar"); // "buscar" o "nuevo"
  const [mensajeExito, setMensajeExito] = useState("");
const [estadisticas, setEstadisticas] = useState(null);
const [mostrarEstadisticas, setMostrarEstadisticas] = useState(false);

  const fetchEstadisticas = async () => {
  const { data } = await supabase
    .from("reservas")
    .select("*");

  if (!data) return;

  const confirmadas = data.filter(r => r.estado === "confirmada");
  const canceladas = data.filter(r => r.estado === "cancelada");
  const pendientes = data.filter(r => r.estado === "pendiente");
  const ingresos = confirmadas.reduce((acc, r) => acc + parseFloat(r.precio || 0), 0);

  const conteoProductos = {};
  confirmadas.forEach(r => {
    const key = `${r.marca} ${r.modelo}`;
    conteoProductos[key] = (conteoProductos[key] || 0) + 1;
  });

  const topProductos = Object.entries(conteoProductos)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }));

  setEstadisticas({
    total: data.length,
    confirmadas: confirmadas.length,
    canceladas: canceladas.length,
    pendientes: pendientes.length,
    ingresos,
    topProductos,
    tortaData: [
      { name: "Confirmadas", value: confirmadas.length, color: "#2ecc71" },
      { name: "Canceladas", value: canceladas.length, color: "#e74c3c" },
      { name: "Pendientes", value: pendientes.length, color: "#f39c12" },
    ]
  });
};

  const fetchReservas = async () => {
    const { data, error } = await supabase
      .from("reservas")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error al cargar reservas:", error);
    } else {
      setReservas(data);
    }
    setLoading(false);
  };

  useEffect(() => {
  if (!autenticado) return;
  fetchReservas();
  fetchEstadisticas();
  const intervalo = setInterval(() => {
    fetchReservas();
    fetchEstadisticas();
  }, 5000);
  return () => clearInterval(intervalo);
}, [autenticado]);

  const handleLogin = () => {
    if (password === "cityofgamers2026") {
      setAutenticado(true);
      setError(false);
    } else {
      setError(true);
    }
  };

  const handleConfirmar = async (reserva) => {
    const { data: producto } = await supabase
      .from("productos")
      .select("stock")
      .eq("id", reserva.producto_id)
      .single();

    if (producto && producto.stock > 0) {
      await supabase
        .from("productos")
        .update({ stock: producto.stock - 1 })
        .eq("id", reserva.producto_id);
    }

    await supabase
      .from("reservas")
      .update({ estado: "confirmada" })
      .eq("id", reserva.id);

    fetchReservas();
  };

  const buscarProductos = async (termino) => {
    setBusquedaProducto(termino);
    if (termino.length < 2) {
      setResultadosBusqueda([]);
      return;
    }
    const { data } = await supabase
      .from("productos")
      .select("*")
      .or(`marca.ilike.%${termino}%,modelo.ilike.%${termino}%`)
      .limit(5);
    setResultadosBusqueda(data || []);
  };

  const handleAumentarStock = async (producto, cantidad) => {
    await supabase
      .from("productos")
      .update({ stock: producto.stock + cantidad })
      .eq("id", producto.id);
    setMensajeExito(`✅ Stock de ${producto.marca} ${producto.modelo} actualizado`);
    setProductoSeleccionado({ ...producto, stock: producto.stock + cantidad });
    setTimeout(() => setMensajeExito(""), 3000);
  };
  const handleEliminarProducto = async (id, nombre) => {
    const confirmar = window.confirm(`¿Seguro que querés eliminar ${nombre}? Esta acción no se puede deshacer.`);
    if (!confirmar) return;

    const { error } = await supabase
      .from("productos")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error al eliminar producto:", error);
    } else {
      setMensajeExito(`✅ ${nombre} eliminado correctamente`);
      setProductoSeleccionado(null);
      setResultadosBusqueda([]);
      setBusquedaProducto("");
      setTimeout(() => setMensajeExito(""), 3000);
    }
  };

  const handleEditarProducto = async () => {
    const { error } = await supabase
      .from("productos")
      .update({
        marca: productoSeleccionado.marca,
        modelo: productoSeleccionado.modelo,
        calidad: productoSeleccionado.calidad,
        precio: parseFloat(productoSeleccionado.precio),
        stock: parseInt(productoSeleccionado.stock),
        sucursal: productoSeleccionado.sucursal,
        imagen: productoSeleccionado.imagen,
        alias: productoSeleccionado.alias,
      })
      .eq("id", productoSeleccionado.id);

    if (error) {
      console.error("Error al editar producto:", error);
    } else {
      setMensajeExito(`✅ ${productoSeleccionado.marca} ${productoSeleccionado.modelo} actualizado correctamente`);
      setTimeout(() => setMensajeExito(""), 3000);
    }
  };

  const handleGuardarNuevo = async () => {
    if (!nuevoProducto.marca || !nuevoProducto.modelo || !nuevoProducto.precio || !nuevoProducto.stock) {
      alert("Completá todos los campos obligatorios");
      return;
    }
    const { error } = await supabase
      .from("productos")
      .insert({
        marca: nuevoProducto.marca,
        modelo: nuevoProducto.modelo,
        calidad: nuevoProducto.calidad,
        precio: parseFloat(nuevoProducto.precio),
        stock: parseInt(nuevoProducto.stock),
        sucursal: nuevoProducto.sucursal,
        imagen: nuevoProducto.imagen,
      });
    if (error) {
      console.error("Error al guardar producto:", error);
    } else {
      setMensajeExito("✅ Producto agregado correctamente");
      setNuevoProducto({ marca: "", modelo: "", calidad: "", precio: "", stock: "", sucursal: "La Paz", imagen: "" });
      setTimeout(() => setMensajeExito(""), 3000);
    }
  };

  const handleCancelar = async (id) => {
    await supabase
      .from("reservas")
      .update({ estado: "cancelada" })
      .eq("id", id);

    fetchReservas();
  };

  if (!autenticado) {
  return (
    <div style={{
      textAlign: "center",
      padding: "80px 20px",
      background: "#030712",
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center"
    }}>
      <h2 style={{ marginBottom: "24px", color: "#e2e8f0", letterSpacing: "2px" }}>🔒 Panel de Administrador</h2>
      <div style={{ position: "relative", width: "280px", margin: "0 auto 12px auto" }}>
        <input
          type={mostrarPassword ? "text" : "password"}
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          style={{
            padding: "12px 44px 12px 12px",
            borderRadius: "8px",
            border: error ? "2px solid #ef4444" : "1px solid #1e3a5f",
            fontSize: "16px",
            width: "100%",
            outline: "none",
            background: "#0f1629",
            color: "#e2e8f0",
          }}
        />
        <span
          onClick={() => setMostrarPassword(!mostrarPassword)}
          style={{
            position: "absolute",
            right: "12px",
            top: "50%",
            transform: "translateY(-50%)",
            cursor: "pointer",
            fontSize: "18px",
            userSelect: "none"
          }}
        >
          {mostrarPassword ? "🙈" : "👁️"}
        </span>
      </div>
      {error && <p style={{ color: "#ef4444", marginBottom: "12px", fontSize: "14px" }}>Contraseña incorrecta</p>}
      <button className="btn" onClick={handleLogin}>Entrar</button>
    </div>
  );
}

  const pendientes = reservas.filter((r) => r.estado === "pendiente");
  const historial = reservas.filter((r) => r.estado !== "pendiente");

  if (loading) return <p style={{ padding: "40px", textAlign: "center" }}>Cargando reservas...</p>;

  return (
    <div className="admin-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "10px" }}>
  <h1 style={{ margin: 0 }}>🛠️ Panel de Administrador</h1>
  <div style={{ display: "flex", gap: "10px" }}>
    <button className="btn" onClick={() => setMostrarEstadisticas(!mostrarEstadisticas)}>
      {mostrarEstadisticas ? "📊 Ocultar estadísticas" : "📊 Ver estadísticas"}
    </button>
    <button className="btn" onClick={() => { setMostrarModalProducto(true); setModoFormulario("buscar"); setBusquedaProducto(""); setResultadosBusqueda([]); setProductoSeleccionado(null); }}>
      ➕ Agregar producto
    </button>
  </div>
</div>

{/* ESTADÍSTICAS */}
{mostrarEstadisticas && estadisticas && (
  <div style={{ marginBottom: "40px" }}>

    {/* TARJETAS */}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "32px" }}>
      <div style={{ background: "#0f1629", border: "1px solid #1e3a5f", borderRadius: "12px", padding: "20px", borderLeft: "4px solid #2563eb" }}>
        <p style={{ fontSize: "12px", color: "#475569", margin: "0 0 8px 0", letterSpacing: "1px", textTransform: "uppercase" }}>Total reservas</p>
        <p style={{ fontSize: "36px", fontWeight: "700", margin: 0, color: "#e2e8f0" }}>{estadisticas.total}</p>
      </div>
      <div style={{ background: "#0f1629", border: "1px solid #1e3a5f", borderRadius: "12px", padding: "20px", borderLeft: "4px solid #22c55e" }}>
        <p style={{ fontSize: "12px", color: "#475569", margin: "0 0 8px 0", letterSpacing: "1px", textTransform: "uppercase" }}>Confirmadas</p>
        <p style={{ fontSize: "36px", fontWeight: "700", margin: 0, color: "#22c55e" }}>{estadisticas.confirmadas}</p>
      </div>
      <div style={{ background: "#0f1629", border: "1px solid #1e3a5f", borderRadius: "12px", padding: "20px", borderLeft: "4px solid #ef4444" }}>
        <p style={{ fontSize: "12px", color: "#475569", margin: "0 0 8px 0", letterSpacing: "1px", textTransform: "uppercase" }}>Canceladas</p>
        <p style={{ fontSize: "36px", fontWeight: "700", margin: 0, color: "#ef4444" }}>{estadisticas.canceladas}</p>
      </div>
      <div style={{ background: "#0f1629", border: "1px solid #1e3a5f", borderRadius: "12px", padding: "20px", borderLeft: "4px solid #f59e0b" }}>
        <p style={{ fontSize: "12px", color: "#475569", margin: "0 0 8px 0", letterSpacing: "1px", textTransform: "uppercase" }}>Ingresos estimados</p>
        <p style={{ fontSize: "30px", fontWeight: "700", margin: 0, color: "#f59e0b" }}>{estadisticas.ingresos} Bs</p>
      </div>
    </div>

    {/* GRÁFICOS */}
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>

      {/* TORTA */}
      <div style={{ background: "#0f1629", borderRadius: "12px", padding: "24px", border: "1px solid #1e3a5f" }}>
        <h3 style={{ marginBottom: "4px", fontSize: "15px", color: "#e2e8f0", fontWeight: "600" }}>Estado de reservas</h3>
        <p style={{ fontSize: "12px", color: "#475569", marginBottom: "16px" }}>Distribución general</p>
        {estadisticas.total === 0 ? (
          <p style={{ color: "#334155", textAlign: "center", padding: "40px 0" }}>Sin datos aún</p>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={estadisticas.tortaData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
                dataKey="value"
              >
                {estadisticas.tortaData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: "#0f1629", border: "1px solid #1e3a5f", borderRadius: "8px", color: "#e2e8f0" }}
                formatter={(value, name) => [`${value}`, name]}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(value) => <span style={{ color: "#93c5fd", fontSize: "12px" }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* BARRAS */}
      <div style={{ background: "#0f1629", borderRadius: "12px", padding: "24px", border: "1px solid #1e3a5f" }}>
        <h3 style={{ marginBottom: "4px", fontSize: "15px", color: "#e2e8f0", fontWeight: "600" }}>Top 5 más reservados</h3>
        <p style={{ fontSize: "12px", color: "#475569", marginBottom: "16px" }}>Productos confirmados</p>
        {estadisticas.topProductos.length === 0 ? (
          <p style={{ color: "#334155", textAlign: "center", padding: "40px 0" }}>Sin datos aún</p>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={estadisticas.topProductos} layout="vertical" margin={{ left: 10, right: 20 }}>
              <XAxis type="number" allowDecimals={false} tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" width={110} tick={{ fill: "#93c5fd", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#0f1629", border: "1px solid #1e3a5f", borderRadius: "8px", color: "#e2e8f0" }}
              />
              <Bar dataKey="value" fill="#2563eb" radius={[0, 6, 6, 0]} name="Reservas" background={{ fill: "#1a2540", radius: [0, 6, 6, 0] }} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

    </div>
  </div>
)}

      {/* MODAL AGREGAR PRODUCTO */}
      {mostrarModalProducto && (
        <div className="modal-overlay" onClick={() => setMostrarModalProducto(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "500px", textAlign: "left" }}>
            <h3 style={{ marginBottom: "16px" }}>➕ Agregar producto</h3>

            {/* TABS */}
            <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
              <button className={modoFormulario === "buscar" ? "btn" : "btn disabled"} onClick={() => setModoFormulario("buscar")}>
                🔍 Buscar existente
              </button>
              <button className={modoFormulario === "nuevo" ? "btn" : "btn disabled"} onClick={() => setModoFormulario("nuevo")}>
                🆕 Nuevo producto
              </button>
            </div>

            {mensajeExito && <p style={{ color: "green", marginBottom: "12px", fontWeight: "bold" }}>{mensajeExito}</p>}

            {/* MODO BUSCAR */}
            {modoFormulario === "buscar" && (
              <div>
                <input
                  type="text"
                  placeholder="Buscar por marca o modelo..."
                  value={busquedaProducto}
                  onChange={(e) => buscarProductos(e.target.value)}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #ccc", fontSize: "15px", outline: "none", marginBottom: "12px" }}
                />
                {resultadosBusqueda.map((p) => (
                  <div key={p.id} onClick={() => setProductoSeleccionado(p)}
                    style={{ padding: "10px", borderRadius: "8px", border: productoSeleccionado?.id === p.id ? "2px solid cadetblue" : "1px solid #ddd", marginBottom: "8px", cursor: "pointer", background: productoSeleccionado?.id === p.id ? "#f0f8ff" : "#fff" }}>
                    <p style={{ fontWeight: "bold", margin: 0 }}>{p.marca} {p.modelo}</p>
                    <p style={{ fontSize: "13px", color: "#475569", margin: 0 }}>{p.calidad} — {p.precio} Bs — Stock: {p.stock} — {p.sucursal}</p>
                  </div>
                ))}

                {productoSeleccionado && (
                  <div style={{ marginTop: "16px", padding: "16px", background: "#f9f9f9", borderRadius: "8px" }}>
                    <p style={{ fontWeight: "bold", marginBottom: "16px" }}>
                      ✏️ Editando: {productoSeleccionado.marca} {productoSeleccionado.modelo}
                    </p>

                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>

                      <div>
                        <label style={{ fontSize: "13px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>Marca</label>
                        <input
                          type="text"
                          value={productoSeleccionado.marca || ""}
                          onChange={(e) => setProductoSeleccionado({ ...productoSeleccionado, marca: e.target.value })}
                          style={{ width: "100%", padding: "8px", borderRadius: "8px", border: "1px solid #ccc", fontSize: "15px", outline: "none" }}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: "13px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>Modelo</label>
                        <input
                          type="text"
                          value={productoSeleccionado.modelo || ""}
                          onChange={(e) => setProductoSeleccionado({ ...productoSeleccionado, modelo: e.target.value })}
                          style={{ width: "100%", padding: "8px", borderRadius: "8px", border: "1px solid #ccc", fontSize: "15px", outline: "none" }}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: "13px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>Stock</label>
                        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                          <input
                            type="number"
                            value={productoSeleccionado.stock}
                            onChange={(e) => setProductoSeleccionado({ ...productoSeleccionado, stock: e.target.value })}
                            style={{ width: "100px", padding: "8px", borderRadius: "8px", border: "1px solid #ccc", fontSize: "15px", outline: "none" }}
                          />
                          <span style={{ fontSize: "13px", color: "#777" }}>o agregá rápido:</span>
                          {[1, 5, 10, 20].map((n) => (
                            <button key={n} className="btn" style={{ padding: "6px 12px" }}
                              onClick={() => setProductoSeleccionado({ ...productoSeleccionado, stock: parseInt(productoSeleccionado.stock) + n })}>
                              +{n}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label style={{ fontSize: "13px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>Precio (Bs)</label>
                        <input
                          type="number"
                          value={productoSeleccionado.precio}
                          onChange={(e) => setProductoSeleccionado({ ...productoSeleccionado, precio: e.target.value })}
                          style={{ width: "100%", padding: "8px", borderRadius: "8px", border: "1px solid #ccc", fontSize: "15px", outline: "none" }}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: "13px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>Calidad</label>
                        <input
                          type="text"
                          value={productoSeleccionado.calidad}
                          onChange={(e) => setProductoSeleccionado({ ...productoSeleccionado, calidad: e.target.value })}
                          style={{ width: "100%", padding: "8px", borderRadius: "8px", border: "1px solid #ccc", fontSize: "15px", outline: "none" }}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: "13px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>Sucursal</label>
                        <select
                          value={productoSeleccionado.sucursal}
                          onChange={(e) => setProductoSeleccionado({ ...productoSeleccionado, sucursal: e.target.value })}
                          style={{ width: "100%", padding: "8px", borderRadius: "8px", border: "1px solid #ccc", fontSize: "15px", outline: "none" }}
                        >
                          <option value="La Paz">La Paz</option>
                          <option value="El Alto">El Alto</option>
                        </select>
                      </div>

                      <div>
                        <label style={{ fontSize: "13px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>Imagen (URL)</label>
                        <input
                          type="text"
                          value={productoSeleccionado.imagen || ""}
                          onChange={(e) => setProductoSeleccionado({ ...productoSeleccionado, imagen: e.target.value })}
                          style={{ width: "100%", padding: "8px", borderRadius: "8px", border: "1px solid #ccc", fontSize: "15px", outline: "none" }}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: "13px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>Alias (palabras clave para búsqueda)</label>
                        <input
                          type="text"
                          placeholder="Ej: SAMSUNGA06, A06 SAMSUNG, A06"
                          value={productoSeleccionado.alias || ""}
                          onChange={(e) => setProductoSeleccionado({ ...productoSeleccionado, alias: e.target.value })}
                          style={{ width: "100%", padding: "8px", borderRadius: "8px", border: "1px solid #ccc", fontSize: "15px", outline: "none" }}
                        />
                      </div>

                      <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
                        <button className="btn" onClick={handleEditarProducto} style={{ flex: 1 }}>
                          💾 Guardar cambios
                        </button>
                        <button className="btn"
                          style={{ background: "#e74c3c", flex: 1 }}
                          onClick={() => handleEliminarProducto(productoSeleccionado.id, `${productoSeleccionado.marca} ${productoSeleccionado.modelo}`)}>
                          🗑️ Eliminar producto
                        </button>
                      </div>

                    </div>
                  </div>
                )}
              </div>
            )}

            {/* MODO NUEVO */}
            {modoFormulario === "nuevo" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {[
                  { label: "Marca *", key: "marca", placeholder: "Ej: SAMSUNG" },
                  { label: "Modelo *", key: "modelo", placeholder: "Ej: A06" },
                  { label: "Calidad", key: "calidad", placeholder: "Ej: ORIGINAL" },
                  { label: "Precio (Bs) *", key: "precio", placeholder: "Ej: 110" },
                  { label: "Stock *", key: "stock", placeholder: "Ej: 10" },
                  { label: "Imagen (URL)", key: "imagen", placeholder: "https://..." },
                ].map(({ label, key, placeholder }) => (
                  <div key={key}>
                    <label style={{ fontSize: "13px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>{label}</label>
                    <input
                      type="text"
                      placeholder={placeholder}
                      value={nuevoProducto[key]}
                      onChange={(e) => setNuevoProducto({ ...nuevoProducto, [key]: e.target.value })}
                      style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #ccc", fontSize: "15px", outline: "none" }}
                    />
                  </div>
                ))}
                <div>
                  <label style={{ fontSize: "13px", fontWeight: "bold", display: "block", marginBottom: "4px" }}>Sucursal *</label>
                  <select
                    value={nuevoProducto.sucursal}
                    onChange={(e) => setNuevoProducto({ ...nuevoProducto, sucursal: e.target.value })}
                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #ccc", fontSize: "15px", outline: "none" }}
                  >
                    <option value="La Paz">La Paz</option>
                    <option value="El Alto">El Alto</option>
                  </select>
                </div>
                <button className="btn" onClick={handleGuardarNuevo} style={{ marginTop: "8px" }}>
                  Guardar producto
                </button>
              </div>
            )}

            <button className="btn disabled" onClick={() => setMostrarModalProducto(false)} style={{ marginTop: "16px", width: "100%" }}>
              Cerrar
            </button>
          </div>
        </div>
      )}

      <h2>📋 Reservas pendientes ({pendientes.length})</h2>
      {pendientes.length === 0 ? (
        <p className="admin-empty">No hay reservas pendientes.</p>
      ) : (
        pendientes.map((r) => (
          <div className="admin-card pendiente" key={r.id}>
            <div className="admin-info">
              <p className="admin-nombre">{r.marca} {r.modelo}</p>
              <p className="admin-detalle">{r.calidad} — {r.precio} Bs</p>
              <p className="admin-detalle">📍 {r.sucursal}</p>
              <p className="admin-tiempo">{tiempoTranscurrido(r.created_at)}</p>
            </div>
            <div className="admin-actions">
              <button className="btn" onClick={() => handleConfirmar(r)}>✅ Confirmar</button>
              <button className="btn warning" onClick={() => handleCancelar(r.id)}>❌ Cancelar</button>
            </div>
          </div>
        ))
      )}

      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginTop: "40px" }}>
        <h2>🕓 Historial</h2>
        {historial.length > 0 && (
          <button className="btn disabled" onClick={() => setMostrarHistorial(!mostrarHistorial)}>
            {mostrarHistorial ? "Ocultar historial" : "Mostrar historial"}
          </button>
        )}
      </div>

      {!mostrarHistorial ? null : historial.length === 0 ? (
        <p className="admin-empty">No hay historial aún.</p>
      ) : (
        historial.map((r) => (
          <div className={`admin-card ${r.estado}`} key={r.id}>
            <div className="admin-info">
              <p className="admin-nombre">{r.marca} {r.modelo}</p>
              <p className="admin-detalle">{r.calidad} — {r.precio} Bs</p>
              <p className="admin-detalle">📍 {r.sucursal}</p>
              <p className="admin-tiempo">{tiempoTranscurrido(r.created_at)}</p>
            </div>
            <div className="admin-actions">
              <span className={`admin-estado ${r.estado}`}>
                {r.estado === "confirmada" ? "✅ Confirmada" : "❌ Cancelada"}
              </span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default Admin;