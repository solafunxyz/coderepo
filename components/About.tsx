export const AboutSection = () => {
  return (
    <section id="about" className="py-12 md:py-24 bg-sol-dark">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          
          {/* Text Content */}
          <div className="space-y-6">
            <h3 className="text-3xl font-bold mb-6 text-white border-l-4 border-sol-green pl-4">
              How $SOLA Works
            </h3>
            <ul className="space-y-6 text-lg text-gray-300">
              <li className="flex items-start gap-4">
                <span className="text-2xl p-2 bg-gray-900 rounded-lg">🐦</span> 
                <div>
                  <strong className="text-sol-green block">Real Data</strong>
                  Fetch SOL-USD daily closes (2020-now).
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="text-2xl p-2 bg-gray-900 rounded-lg">📊</span> 
                <div>
                  <strong className="text-sol-green block">Market Physics</strong>
                  Price Pumps = Deadly upper pipes.<br/>
                  Market Dumps = Lower traps.
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="text-2xl p-2 bg-gray-900 rounded-lg">💎</span> 
                <div>
                  <strong className="text-sol-green block">Hodl to Win</strong>
                  Score = Bars survived → HODL $SOLA for army power
                </div>
              </li>
            </ul>
          </div>

          {/* Visual Content */}
          <div className="flex justify-center items-center relative">
            {/* Background Glow */}
            <div className="absolute inset-0 bg-sol-green/20 blur-[100px] rounded-full pointer-events-none" />
            <div className="text-7xl md:text-[12rem] relative z-10 drop-shadow-2xl">
              🚀🐦
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
};
