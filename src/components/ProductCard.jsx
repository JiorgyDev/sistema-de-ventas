import { useState } from "react";
import { tiempoTranscurrido } from "../lib/timeHelper";

function ProductCard({ product, onReserve }) {
  const [imagenAmpliada, setImagenAmpliada] = useState(false);

  const getStatus = () => {
    if (product.stock >= 6) return <p className="stock available">● {product.stock} disponibles</p>;
    if (product.stock >= 1 && product.stock < 6) return <p className="stock low">● Quedan {product.stock} unidades</p>;
    if (product.stock === 0) return <p className="stock out">● Sin stock</p>;
  };

  const getButton = () => {
    if (product.stock === 0) return <button className="btn agotado" style={{ width: "100%" }}>Agotado</button>;
    if (product.stock >= 6) return <button className="btn" style={{ width: "100%" }} onClick={() => onReserve(product)}>Contactar</button>;
    return <button className="btn warning" style={{ width: "100%" }} onClick={() => onReserve(product)}>Reservar</button>;
  };

  return (
    <div className="product-row">

      <div className="product-image" onClick={() => setImagenAmpliada(true)} style={{ cursor: "zoom-in" }}>
        <img src={product.imagen} alt={`${product.marca} ${product.modelo}`} />
      </div>

      <div className="product-info">
        <span className="product-badge">{product.marca}</span>
        <h3>{product.modelo}</h3>
        <p className="calidad">{product.calidad}</p>
        <p className="price">{product.precio} Bs</p>
      </div>

      <div className="product-info">
        {getStatus()}
        <p className="update">{tiempoTranscurrido(product.updated_at)}</p>
        {getButton()}
      </div>

      {imagenAmpliada && (
        <div className="imagen-overlay" onClick={() => setImagenAmpliada(false)}>
          <img src={product.imagen} alt={`${product.marca} ${product.modelo}`} />
        </div>
      )}

    </div>
  );
}

export default ProductCard;