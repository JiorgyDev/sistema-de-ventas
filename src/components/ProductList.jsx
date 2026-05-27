import ProductCard from "./ProductCard";
import Skeleton from "./Skeleton";

function ProductList({ products, loading, onReserve }) {
  if (loading) {
    return (
      <section className="products container">
        <Skeleton />
        <Skeleton />
        <Skeleton />
      </section>
    );
  }

  if (products.length === 0) {
    return <p style={{ textAlign: "center", padding: "40px" }}>No hay productos disponibles.</p>;
  }

  return (
    <section className="products container">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} onReserve={onReserve} />
      ))}
    </section>
  );
}

export default ProductList;