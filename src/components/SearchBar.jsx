function SearchBar({ search, setSearch, sucursal, setSucursal, orden, setOrden }) {
  return (
    <section className="search container">
      <select
        value={sucursal}
        onChange={(e) => setSucursal(e.target.value)}
        className="sucursal-select"
      >
        <option value="La Paz">La Paz</option>
        <option value="El Alto">El Alto</option>
      </select>

      <input
        type="text"
        placeholder="🔍 Buscar modelo (Ej: Samsung A06)"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <select
        value={orden}
        onChange={(e) => setOrden(e.target.value)}
        className="sucursal-select"
      >
        <option value="nombre">Por nombre</option>
        <option value="precio_asc">Menor a Mayor</option>
        <option value="precio_desc">Mayor a Menor</option>
        <option value="stock">Mayor stock</option>
      </select>
    </section>
  );
}

export default SearchBar;