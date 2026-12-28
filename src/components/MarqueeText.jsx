function MarqueeText({ children }) {
  return (
    <span className="marquee-window">
      <span className="marquee-track" aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => (
          <span className="marquee-copy" key={index}>{children}</span>
        ))}
      </span>
      <span className="marquee-sr-only">{children}</span>
    </span>
  );
}

export default MarqueeText;
