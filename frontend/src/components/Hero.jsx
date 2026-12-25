export default function Hero({ onStart }) {
  return (
    <section className="hero">
      <p className="small-text">YOUR PHOTOS, YOUR GALLERY</p>
      <h2>
        Tara Photo,
        <br />
        Tari Potani Gallery
      </h2>
      <p className="sub-text">
        Cloud Drive connect kar, ane tari VIP gallery ni link badha ne mokal.
      </p>
      <button className="gold-btn" onClick={onStart}>
        Gallery Banavo
      </button>
    </section>
  );
}
