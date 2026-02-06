
import React, { useState, useEffect } from 'react';
import { 
  generateShopConfig, 
  generateProducts, 
  generateAIImage 
} from './services/geminiService';
import { ShopConfig, Product, AppState } from './types';
import { Button } from './components/Button';

const App: React.FC = () => {
  // Use a niche that fits the datacenter theme while allowing for the 'WEBSHOP CCS' branding.
  const [niche, setNiche] = useState('Enterprise IT Infrastructure and Server Solutions');
  const [state, setState] = useState<AppState>({
    isGenerating: false,
    shopConfig: null,
    products: [],
    heroImageUrl: null,
    productImages: {},
    error: null
  });

  const handleBuildShop = async () => {
    setState(prev => ({ ...prev, isGenerating: true, error: null }));
    try {
      const config = await generateShopConfig(niche);
      const products = await generateProducts(niche);
      
      setState(prev => ({ ...prev, shopConfig: config, products }));

      // Parallelize image generation
      // The service now ensures the heroImagePrompt centers around a datacenter.
      const heroPromise = generateAIImage(config.heroImagePrompt, "16:9");
      const productPromises = products.slice(0, 4).map(p => 
        generateAIImage(p.imagePrompt, "1:1").then(url => ({ id: p.id, url }))
      );

      const [heroUrl, ...productImgResults] = await Promise.all([heroPromise, ...productPromises]);
      
      const productImagesMap: Record<string, string> = {};
      productImgResults.forEach(res => {
        productImagesMap[res.id] = res.url;
      });

      setState(prev => ({ 
        ...prev, 
        heroImageUrl: heroUrl, 
        productImages: productImagesMap,
        isGenerating: false 
      }));

    } catch (err: any) {
      setState(prev => ({ ...prev, error: err.message, isGenerating: false }));
    }
  };

  // Initial build for a first-load "Wow" effect
  useEffect(() => {
    handleBuildShop();
  }, []);

  if (!state.shopConfig && state.isGenerating) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="w-16 h-16 border-4 border-[#6d9bc3] border-t-transparent rounded-full animate-spin mb-6"></div>
        <h2 className="text-xl font-brand text-slate-800 uppercase tracking-widest">Constructing Archive...</h2>
        <p className="text-slate-500 mt-2 font-medium">Harnessing Gemini for your Infrastructure Site</p>
      </div>
    );
  }

  const { shopConfig, products, heroImageUrl, productImages } = state;

  return (
    <div className="min-h-screen bg-white selection:bg-[#6d9bc3] selection:text-white">
      {/* Utility Bar - From screenshot */}
      <div className="bg-[#6d9bc3] text-white text-[12px] py-2 text-center font-medium flex items-center justify-center gap-2 px-4 relative z-[60]">
        <i className="fas fa-check"></i>
        <span>{shopConfig?.promotionalText || 'Gratis verzending bij bestellingen met een minimumbestelwaarde van 39 €'}</span>
        <i className="fas fa-check"></i>
        <button className="absolute right-4 text-white/80 hover:text-white">
          <i className="fas fa-times"></i>
        </button>
      </div>

      {/* Hero Section */}
      <section className="relative h-[80vh] overflow-hidden">
        {heroImageUrl ? (
          <img 
            src={heroImageUrl} 
            alt="Hero Background" 
            className="absolute inset-0 w-full h-full object-cover animate-in fade-in zoom-in-105 duration-1000"
          />
        ) : (
          <div className="absolute inset-0 bg-slate-200 animate-pulse"></div>
        )}
        {/* Overlay to ensure text readability */}
        <div className="absolute inset-0 bg-black/40"></div>

        {/* Navigation - Enhanced version of screenshot */}
        <header className="absolute top-8 left-1/2 -translate-x-1/2 w-[90%] max-w-7xl z-50">
          <div className="flex items-center justify-between px-8 py-4 rounded-xl glass-nav shadow-2xl border-white/30">
            <h1 className="text-2xl font-brand font-black tracking-tighter text-slate-900 truncate max-w-[250px] uppercase">
              {shopConfig?.storeName || 'WEBSHOP CCS'}
            </h1>
            
            <nav className="hidden lg:flex items-center gap-10 text-[13px] font-bold text-slate-700 uppercase tracking-widest">
              <a href="#" className="text-[#6d9bc3] hover:text-[#5a87af] transition-colors border-b-2 border-[#6d9bc3] pb-1">Home</a>
              <div className="group relative">
                <a href="#" className="hover:text-[#6d9bc3] flex items-center gap-1 transition-colors">Webshop <i className="fas fa-chevron-down text-[10px]"></i></a>
              </div>
              <a href="#" className="hover:text-[#6d9bc3] transition-colors">Merken</a>
              <a href="#" className="hover:text-[#6d9bc3] transition-colors">Contact</a>
            </nav>

            <div className="flex items-center gap-7 text-slate-800">
              <button className="hover:text-[#6d9bc3] transition-colors"><i className="fas fa-user"></i></button>
              <button className="hover:text-[#6d9bc3] transition-colors"><i className="fas fa-search"></i></button>
              <button className="hover:text-[#6d9bc3] transition-colors"><i className="fas fa-heart"></i></button>
              <button className="hover:text-[#6d9bc3] relative transition-colors">
                <i className="fas fa-shopping-cart"></i>
                <span className="absolute -top-2 -right-2 bg-[#6d9bc3] text-white text-[9px] w-4.5 h-4.5 flex items-center justify-center rounded-full font-bold">0</span>
              </button>
            </div>
          </div>
        </header>

        {/* Hero Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <div className="p-3 bg-white/10 backdrop-blur-md rounded-lg border border-white/20 mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
             <button 
              onClick={() => {
                const newNiche = prompt("Enter a new niche for the Datacenter shop:", niche);
                if (newNiche) {
                  setNiche(newNiche);
                  handleBuildShop();
                }
              }}
              className="text-[11px] font-bold uppercase tracking-widest text-white px-5 py-1.5 flex items-center gap-2 hover:bg-white/10 transition-colors"
            >
              <i className="fas fa-server"></i> RE-ARCHITECT DATACENTER
            </button>
          </div>
          <h2 className="text-5xl md:text-8xl font-brand font-black text-white mb-6 drop-shadow-2xl uppercase tracking-tighter">
            {shopConfig?.storeName}
          </h2>
          <p className="text-white/90 text-lg md:text-2xl font-medium tracking-wide max-w-3xl drop-shadow-lg leading-relaxed">
            {shopConfig?.tagline}
          </p>
          <button className="mt-10 bg-white text-slate-900 px-10 py-4 rounded-full font-bold uppercase tracking-widest shadow-2xl hover:bg-slate-100 transition-all transform hover:-translate-y-1">
             ONTDEK COLLECTIE
          </button>
        </div>
      </section>

      {/* Main Content - Welkom Area */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-4xl mx-auto text-center space-y-10">
          <div className="space-y-4">
            <h3 className="text-4xl md:text-5xl font-brand font-extrabold text-slate-900 uppercase tracking-tight">
              {shopConfig?.welcomeMessage || 'Welkom op onze CCS Webshop'}
            </h3>
            <div className="w-20 h-1.5 bg-[#6d9bc3] mx-auto rounded-full"></div>
          </div>
          
          <div className="text-slate-600 leading-loose max-w-3xl mx-auto space-y-6">
            <p className="text-xl font-light leading-relaxed">{shopConfig?.description}</p>
            <div className="text-[14px] font-bold text-slate-800 uppercase tracking-widest pt-8 space-y-2 border-t border-slate-100 mt-10">
              <p className="flex items-center justify-center gap-2">
                <i className="fas fa-truck-fast text-[#6d9bc3]"></i>
                GRATIS VERZENDING VANAF AANKOPEN BOVEN DE 39,00 € INCL. BTW.
              </p>
              <p className="flex items-center justify-center gap-2">
                <i className="fas fa-receipt text-[#6d9bc3]"></i>
                ALLE VERMELDE ARTIKEL PRIJZEN ZIJN INCLUSIEF BTW.
              </p>
            </div>
          </div>

          <div className="pt-8">
            <button className="bg-[#6d9bc3] text-white px-12 py-5 rounded-full font-bold uppercase tracking-widest shadow-2xl shadow-[#6d9bc3]/30 hover:bg-[#5a87af] hover:scale-105 transition-all">
              PROMOTIE <i className="fas fa-arrow-right ml-3 text-[12px]"></i>
            </button>
          </div>
        </div>
      </section>

      {/* Dynamic Product Grid */}
      {products.length > 0 && (
        <section className="py-24 bg-slate-50 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row items-center justify-between mb-16 gap-6">
              <div>
                <h4 className="text-3xl font-brand font-black uppercase tracking-tight text-slate-900">Featured Infrastructure</h4>
                <p className="text-slate-500 font-medium mt-1">High-performance solutions for your enterprise</p>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                {shopConfig?.categories.map(cat => (
                  <span key={cat} className="text-[10px] font-bold uppercase bg-white border border-slate-200 px-4 py-1.5 rounded-full text-slate-600 hover:border-[#6d9bc3] hover:text-[#6d9bc3] transition-colors cursor-default">
                    {cat}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
              {products.map((product) => (
                <div key={product.id} className="product-card bg-white rounded-3xl overflow-hidden shadow-sm transition-all flex flex-col group border border-slate-100">
                  <div className="aspect-square bg-slate-100 relative overflow-hidden">
                    {productImages[product.id] ? (
                      <img 
                        src={productImages[product.id]} 
                        alt={product.name} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <i className="fas fa-microchip text-slate-200 text-5xl animate-pulse"></i>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors"></div>
                    <button className="absolute bottom-6 right-6 bg-white w-12 h-12 rounded-full shadow-2xl flex items-center justify-center text-slate-900 opacity-0 translate-y-6 group-hover:opacity-100 group-hover:translate-y-0 transition-all hover:bg-[#6d9bc3] hover:text-white">
                      <i className="fas fa-plus"></i>
                    </button>
                  </div>
                  <div className="p-8 flex flex-col flex-1">
                    <span className="text-[10px] font-bold text-[#6d9bc3] uppercase mb-2 tracking-widest">{product.category}</span>
                    <h5 className="font-bold text-slate-900 text-lg mb-3 leading-tight group-hover:text-[#6d9bc3] transition-colors">{product.name}</h5>
                    <p className="text-slate-500 text-sm line-clamp-3 mb-6 flex-1 leading-relaxed italic">"{product.description}"</p>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                      <span className="text-xl font-brand font-black text-slate-900 tracking-tighter">{product.price}</span>
                      <button className="text-[12px] font-bold text-slate-400 hover:text-[#6d9bc3] uppercase tracking-widest transition-colors flex items-center gap-1">
                        Details <i className="fas fa-arrow-right text-[10px]"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-20 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 items-center gap-12">
          <div className="space-y-4 text-center md:text-left">
            <h4 className="font-brand font-black text-2xl text-slate-900 uppercase tracking-tighter">{shopConfig?.storeName}</h4>
            <p className="text-[12px] text-slate-400 font-medium leading-relaxed max-w-xs mx-auto md:mx-0">
              Transforming IT landscapes with premium datacenter infrastructure. 
              © 2023 - 2026 {shopConfig?.storeName}
            </p>
          </div>
          <div className="flex flex-col items-center gap-4 text-slate-500 text-xs font-bold uppercase tracking-widest">
            <div className="flex gap-10">
               <a href="#" className="hover:text-[#6d9bc3] transition-colors">Privacy</a>
               <a href="#" className="hover:text-[#6d9bc3] transition-colors">Terms</a>
               <a href="#" className="hover:text-[#6d9bc3] transition-colors">Returns</a>
            </div>
            <div className="w-10 h-1 bg-[#6d9bc3]/20 rounded-full mt-2"></div>
          </div>
          <div className="flex gap-5 justify-center md:justify-end">
            <button className="w-12 h-12 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:border-[#6d9bc3] hover:text-[#6d9bc3] hover:bg-slate-50 transition-all">
              <i className="fab fa-instagram text-lg"></i>
            </button>
            <button className="w-12 h-12 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:border-[#6d9bc3] hover:text-[#6d9bc3] hover:bg-slate-50 transition-all">
              <i className="fab fa-facebook-f text-lg"></i>
            </button>
            <button className="w-12 h-12 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:border-[#6d9bc3] hover:text-[#6d9bc3] hover:bg-slate-50 transition-all">
              <i className="fab fa-linkedin-in text-lg"></i>
            </button>
          </div>
        </div>
      </footer>

      {/* Generation Overlay */}
      {state.isGenerating && (
        <div className="fixed inset-0 bg-white/95 backdrop-blur-md z-[100] flex flex-col items-center justify-center animate-in fade-in duration-300">
           <div className="w-20 h-20 border-4 border-[#6d9bc3] border-t-transparent rounded-full animate-spin mb-8"></div>
           <p className="font-brand text-slate-900 text-xl font-bold uppercase tracking-widest animate-pulse">Initializing Datacenter Forge...</p>
           <p className="text-slate-500 mt-2 text-sm italic">Designing professional infrastructure branding</p>
        </div>
      )}
    </div>
  );
};

export default App;
