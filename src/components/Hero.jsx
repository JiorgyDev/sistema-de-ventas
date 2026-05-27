function Hero() {
  const numero = "59169713273";
  const mensaje = encodeURIComponent("Hola, vi su página y quiero información sobre pantallas disponibles");
  const link = `https://wa.me/${numero}?text=${mensaje}`;

  return (
    <section className="hero">
      <div className="logo-container">
        <img
          className="logo-img"
          src="https://mdzmmhlvzixgzqmhznhg.supabase.co/storage/v1/object/public/profile-images/cityofgamers/cityofgamersperfil.jpeg"
          alt="Logo City Gamers"
        />
      </div>
      <h2>CITY GAMERS</h2>
      <p>Pantallas originales con disponibilidad en tiempo real — reservá en segundos.</p>
      <a href={link} target="_blank" rel="noopener noreferrer">
        <button className="btn">Iniciar Chat</button>
      </a>
    </section>
  );
}

export default Hero;