import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Hero from "./components/Hero";
import SearchBar from "./components/SearchBar";
import ProductList from "./components/ProductList";
import Modal from "./components/Modal";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";
import { supabase } from "./lib/supabaseClient";

function Tienda() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sucursal, setSucursal] = useState("La Paz");
  const [orden, setOrden] = useState("nombre");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [confirmed, setConfirmed] = useState(false);

  const fetchProducts = async (sucursalActual) => {
    const { data, error } = await supabase
      .from("productos")
      .select("*")
      .eq("sucursal", sucursalActual);

    if (error) {
      console.error("Error al cargar productos:", error);
    } else {
      setProducts(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    setLoading(true);
    fetchProducts(sucursal);

    const canal = supabase
      .channel("productos_realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "productos" },
        () => fetchProducts(sucursal)
      )
      .subscribe();

    return () => supabase.removeChannel(canal);
  }, [sucursal]);

  const filteredProducts = products
    .filter((p) => {
      const term = search.toLowerCase().replace(/\s+/g, "");
      const campos = [
        p.marca, p.modelo, p.calidad, p.alias
      ].map(c => c?.toLowerCase().replace(/\s+/g, "") || "");

      return campos.some(c => c.includes(term));
    })
    .sort((a, b) => {
      if (orden === "precio_asc") return a.precio - b.precio;
      if (orden === "precio_desc") return b.precio - a.precio;
      if (orden === "stock") return b.stock - a.stock;
      return `${a.marca} ${a.modelo}`.localeCompare(`${b.marca} ${b.modelo}`);
    });

  const handleOpenModal = (product) => {
    setConfirmed(false);
    setSelectedProduct(product);
  };

  const handleConfirm = () => setConfirmed(true);

  const handleCancel = () => {
    setSelectedProduct(null);
    setConfirmed(false);
  };

  return (
    <>
      <Hero />
      <SearchBar
        search={search}
        setSearch={setSearch}
        sucursal={sucursal}
        setSucursal={setSucursal}
        orden={orden}
        setOrden={setOrden}
      />
      <ProductList
        products={filteredProducts}
        loading={loading}
        onReserve={handleOpenModal}
      />
      <Modal
        product={selectedProduct}
        confirmed={confirmed}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Tienda />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;