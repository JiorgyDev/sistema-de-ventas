import { useNavigate } from "react-router-dom";

function NotFound() {
  const navigate = useNavigate();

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
      <h1 style={{ fontSize: "80px", margin: "0", color: "#2563eb", fontWeight: "700", letterSpacing: "4px" }}>404</h1>
      <h2 style={{ fontSize: "22px", marginBottom: "12px", color: "#e2e8f0", fontWeight: "600" }}>Página no encontrada</h2>
      <p style={{ color: "#475569", marginBottom: "32px", fontSize: "15px" }}>
        La página que buscás no existe o fue movida.
      </p>
      <button className="btn" onClick={() => navigate("/")}>
        Volver al inicio
      </button>
    </div>
  );
}

export default NotFound;