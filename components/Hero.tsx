export const HeroSection = () => {
  const playHref = "/play";
  const buyHref = process.env.NEXT_PUBLIC_BUY_URL?.trim() || "";

  return (
    <section className="relative py-14 md:py-24 lg:py-32 text-center bg-hero-gradient">
      <div className="container mx-auto px-4">
        <h1 className="mb-4 text-4xl md:text-7xl font-black drop-shadow-neon">
          <span className="bg-gradient-to-tr from-sol-yellow to-sol-green bg-clip-text text-transparent">
            SOLA
          </span>
        </h1>
        <h2 className="mb-8 text-2xl md:text-3xl font-bold tracking-widest text-white/90">
          Speed of Light Army 🐦
        </h2>
        <p className="mx-auto max-w-6xl mb-10 text-lg md:text-xl text-gray-200 leading-relaxed font-light">
          Flappy Bird on REAL SOL chart since 2020 launch!{" "}
          <span className="text-sol-green">Pumps</span> = deadly upper pipes. 
          <span className="text-red-400"> Dumps</span> = lower traps.<br/>
          Survive bars for glory. $SOLA memecoin live on pump.fun → Raydium moon! 🚀
        </p>
        
        <div className="flex flex-col md:flex-row gap-5 justify-center items-center">
          <a
            href={playHref}
            className="px-12 py-2 text-xl font-bold text-black rounded-lg transition-all duration-300 hover:scale-105 shadow-neon hover:shadow-neon-hover bg-gradient-to-tr from-sol-yellow to-sol-green"
          >
            PLAY NOW 🐦
          </a>
          {buyHref ? (
            <a 
              href={buyHref}
              target="_blank"
              rel="noreferrer noopener"
              className="px-12 py-2 text-xl font-bold text-white border border-white/30 rounded-lg duration-500 hover:bg-white/80 hover:text-black hover:scale-105 transition-all"
            >
              BUY $SOLA
            </a>
          ) : (
            <span className="cursor-not-allowed rounded-lg border border-white/20 px-12 py-2 text-xl font-bold text-white/60">
              BUY $SOLA
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
