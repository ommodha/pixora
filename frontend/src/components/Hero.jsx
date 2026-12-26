export default function Hero({ onStart }) {
  return (
    <section className="hero">
      <p className="small-text">YOUR PHOTOS, YOUR GALLERY</p>
      <h2>
        Your Memories,
        <br />
        Elegantly Curated.
      </h2>
      <p className="sub-text">
        Connect your cloud drive to create stunning, shareable photo
        galleries—beautiful on every device.
      </p>
      <button className="gold-btn" onClick={onStart}>
        Create Your Gallery
      </button>
    </section>
  );
}
