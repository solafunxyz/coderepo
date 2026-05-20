const RoadmapItem = ({ 
  title, 
  desc, 
  done 
}: { 
  title: string; 
  desc: string; 
  done?: boolean;
}) => {
  return (
    <div className={`relative pl-8 mb-8 border-l-2 ${done ? 'border-sol-yellow' : 'border-sol-green'}`}>
      {/* Dot on the line */}
      <div 
        className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 ${
          done ? 'bg-sol-yellow border-sol-yellow' : 'bg-black border-sol-green'
        }`} 
      />
      <h5 className={`text-xl font-bold mb-1 ${done ? 'text-sol-yellow' : 'text-white'}`}>
        {title}
      </h5>
      <p className="text-gray-400 font-light text-sm">{desc}</p>
    </div>
  );
};

export const Roadmap = () => {
  return (
    <section className="py-12 md:py-20 bg-black/50 border-t border-gray-900">
      <div className="container mx-auto px-4">
        <h2 className="text-center mb-16 text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">
          Roadmap to Moon
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-4xl mx-auto">
          {/* Column 1: Completed */}
          <div>
            <RoadmapItem 
              title="✅ Pygame Prototype" 
              desc="Flap locally! Initial physics engine testing." 
              done 
            />
            <RoadmapItem 
              title="✅ Web Version Live" 
              desc="SOLAFUN.xyz launch. Global leaderboard integration." 
              done 
            />
          </div>

          {/* Column 2: Upcoming */}
          <div>
            <RoadmapItem 
              title="🔥 $SOLA on pump.fun" 
              desc="Bonding curve → 100x. Community takeover."
            />
            <RoadmapItem 
              title="🌕 Raydium DEX" 
              desc="MC $69k auto-migrate. Liquidity burn."
            />
            <RoadmapItem 
              title="⚔️ Army Updates" 
              desc="Mobile app, NFTs, CEX listings."
            />
          </div>
        </div>
      </div>
    </section>
  );
};
