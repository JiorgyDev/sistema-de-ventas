import { supabase } from "../lib/supabaseClient";

function Modal({ product, confirmed, onConfirm, onCancel }) {
  if (!product) return null;

  const numero = "59169713273";
  const mensaje = encodeURIComponent(
    `Hola, quiero información sobre ${product.marca} ${product.modelo} (${product.calidad}) - Precio: ${product.precio} Bs`
  );
  const link = `https://wa.me/${numero}?text=${mensaje}`;

  const handleConfirm = async () => {
    const { error } = await supabase
      .from("reservas")
      .insert({
        producto_id: product.id,
        marca: product.marca,
        modelo: product.modelo,
        calidad: product.calidad,
        precio: product.precio,
        sucursal: product.sucursal,
        estado: "pendiente",
      });

    if (error) {
      console.error("Error al crear reserva:", error);
    } else {
      onConfirm();
    }
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>

        {!confirmed ? (
          <>
            <h3>🛒 Confirmar reserva</h3>
            <p className="modal-product">{product.marca} {product.modelo}</p>
            <p className="modal-quality">{product.calidad}</p>
            <p className="modal-price">{product.precio} Bs</p>
            <p className="modal-question">¿Desea reservar este producto?</p>
            <div className="modal-buttons">
              <button className="btn" onClick={handleConfirm}>Sí, reservar</button>
              <button className="btn disabled" onClick={onCancel}>Cancelar</button>
            </div>
          </>
        ) : (
          <>
            <h3>✅ ¡Perfecto!</h3>
            <p className="modal-question">Un asesor lo atenderá en un momento.</p>
            <div className="modal-buttons">
              <a href={link} target="_blank" rel="noopener noreferrer" onClick={onCancel}>
                <button className="btn">Ir a WhatsApp</button>
              </a>
              <button className="btn disabled" onClick={onCancel}>Cancelar</button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}

export default Modal;