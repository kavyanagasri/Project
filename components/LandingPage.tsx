
import React from 'react';

interface LandingPageProps {
  onGetStarted: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  const [showDemo, setShowDemo] = React.useState(false);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-indigo-500/30 overflow-x-hidden scroll-smooth">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-slate-950/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <i className="fa-solid fa-brain text-white text-xl"></i>
            </div>
            <span className="text-xl font-bold tracking-tight">DocIntel<span className="text-indigo-400">Pro</span></span>
          </div>
          <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-400">
            <a href="#features" onClick={(e) => scrollToSection(e, 'features')} className="hover:text-white transition-colors">Features</a>
            <a href="#solutions" onClick={(e) => scrollToSection(e, 'solutions')} className="hover:text-white transition-colors">Solutions</a>
            <a href="#enterprise" onClick={(e) => scrollToSection(e, 'enterprise')} className="hover:text-white transition-colors">Enterprise</a>
            <button 
              onClick={onGetStarted}
              className="px-6 py-2.5 bg-white text-slate-950 rounded-full font-bold hover:bg-indigo-50 transition-all"
            >
              Sign In
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-indigo-600/20 rounded-full blur-[120px] opacity-50"></div>
          <div className="absolute top-[20%] left-[20%] w-[300px] h-[300px] bg-violet-600/10 rounded-full blur-[80px]"></div>
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-8 animate-in fade-in slide-in-from-top-4 duration-1000">
            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-300">New: Gemini 3 Integration</span>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black mb-8 tracking-tighter leading-tight animate-in fade-in slide-in-from-bottom-8 duration-1000">
            Intelligence <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-indigo-300">Beyond the Page.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
            DocIntel Pro combines advanced RAG pipelines with semantic visual intelligence to transform your static documents into a living knowledge base.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
            <button 
              onClick={onGetStarted}
              className="w-full sm:w-auto px-10 py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold shadow-2xl shadow-indigo-500/20 transition-all flex items-center justify-center"
            >
              Start Free Trial <i className="fa-solid fa-arrow-right-long ml-3"></i>
            </button>
            <button 
              onClick={() => setShowDemo(true)}
              className="w-full sm:w-auto px-10 py-5 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-2xl font-bold backdrop-blur-sm transition-all"
            >
              Watch Demo
            </button>
          </div>
        </div>

        {/* Dashboard Preview */}
        <div className="max-w-6xl mx-auto mt-24 relative animate-in zoom-in-95 duration-1000 delay-500">
          <div className="relative rounded-[2.5rem] border border-white/10 bg-slate-900/50 p-4 shadow-3xl overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-600/10 to-transparent pointer-events-none"></div>
            <div className="bg-slate-950 rounded-[2rem] border border-white/5 aspect-video flex items-center justify-center overflow-hidden">
                {/* Simulated Product UI */}
                <div className="w-full h-full flex flex-col p-8 opacity-60 group-hover:opacity-100 transition-opacity duration-700">
                   <div className="flex items-center justify-between mb-12">
                      <div className="flex space-x-4">
                        <div className="w-12 h-3 bg-slate-800 rounded-full"></div>
                        <div className="w-20 h-3 bg-slate-800 rounded-full"></div>
                        <div className="w-16 h-3 bg-slate-800 rounded-full"></div>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-indigo-500/20"></div>
                   </div>
                   <div className="grid grid-cols-12 gap-8 flex-1">
                      <div className="col-span-3 space-y-4">
                        {Array.from({length: 6}).map((_, i) => (
                           <div key={i} className="h-4 bg-slate-900 border border-white/5 rounded-lg w-full"></div>
                        ))}
                      </div>
                      <div className="col-span-9 bg-slate-900/50 border border-white/5 rounded-3xl p-8 relative overflow-hidden">
                        <div className="max-w-md space-y-4">
                           <div className="h-4 bg-indigo-500/20 rounded-full w-1/2"></div>
                           <div className="h-4 bg-slate-800 rounded-full w-full"></div>
                           <div className="h-4 bg-slate-800 rounded-full w-5/6"></div>
                           <div className="h-4 bg-slate-800 rounded-full w-4/6"></div>
                        </div>
                        <div className="absolute bottom-8 right-8 flex space-x-2">
                           <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center"><i className="fa-solid fa-paper-plane text-xs"></i></div>
                        </div>
                      </div>
                   </div>
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-20 h-20 bg-white text-slate-950 rounded-full flex items-center justify-center shadow-2xl scale-100 group-hover:scale-110 transition-transform cursor-pointer">
                        <i className="fa-solid fa-play text-2xl"></i>
                    </div>
                </div>
            </div>
          </div>
          {/* Floating UI Elements */}
          <div className="absolute -left-12 top-24 w-64 p-4 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl animate-bounce" style={{ animationDuration: '4s' }}>
            <div className="flex items-center space-x-3 mb-2">
              <i className="fa-solid fa-circle-check text-emerald-400"></i>
              <span className="text-xs font-bold text-slate-300">Extraction Complete</span>
            </div>
            <div className="h-1.5 bg-emerald-500/20 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 w-full"></div>
            </div>
          </div>
          <div className="absolute -right-8 bottom-12 w-56 p-4 bg-indigo-600 rounded-2xl shadow-2xl animate-bounce" style={{ animationDuration: '5s', animationDelay: '1s' }}>
            <p className="text-xs font-bold mb-1">AI Suggestion</p>
            <p className="text-[10px] text-indigo-100 leading-tight">Summarize Q3 financial liability clauses for risk assessment.</p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 border-y border-white/5 bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
          {[
            { label: 'Documents Processed', value: '4.2M+' },
            { label: 'Uptime Reliability', value: '99.9%' },
            { label: 'Active Analysts', value: '18k+' },
            { label: 'Avg Extraction Time', value: '0.8s' },
          ].map((stat, i) => (
            <div key={i} className="space-y-2">
              <p className="text-3xl font-black tracking-tighter text-white">{stat.value}</p>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-20 text-center">
            <h2 className="text-4xl font-bold mb-4 tracking-tight">Full-Stack Document Intelligence</h2>
            <p className="text-slate-400 max-w-xl mx-auto">A unified engine for ingestion, vectorization, and natural language reasoning.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: 'fa-microscope',
                title: 'Semantic Discovery',
                desc: 'Move beyond keyword search. Our RAG engine understands the context, intent, and relationships within your data corpus.'
              },
              {
                icon: 'fa-wand-magic-sparkles',
                title: 'Instant Extraction',
                desc: 'Automatically pull structured entities, dates, and sentiment profiles from unstructured PDFs, Word files, and raw text.'
              },
              {
                icon: 'fa-shield-halved',
                title: 'Enterprise Security',
                desc: 'Role-based access controls, usage quotas, and full audit logs ensure your proprietary data remains safe and compliant.'
              }
            ].map((f, i) => (
              <div key={i} className="p-8 rounded-[2rem] border border-white/5 bg-white/5 hover:bg-white/10 transition-colors group">
                <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-400 text-2xl mb-6 group-hover:scale-110 transition-transform">
                  <i className={`fa-solid ${f.icon}`}></i>
                </div>
                <h3 className="text-xl font-bold mb-3">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Solutions */}
      <section id="solutions" className="py-32 px-6 bg-slate-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6 tracking-tight leading-tight">Tailored for High-Stakes <br /><span className="text-indigo-400">Knowledge Work.</span></h2>
              <p className="text-slate-400 mb-10 leading-relaxed">Whether you're in legal discovery, financial analysis, or medical research, DocIntel Pro adapts to your domain-specific language and requirements.</p>
              
              <div className="space-y-6">
                {[
                  { title: 'Legal & Compliance', desc: 'Automated contract review and risk assessment with citation tracking.' },
                  { title: 'Financial Services', desc: 'Extract key metrics from quarterly reports and market research instantly.' },
                  { title: 'Research & Academia', desc: 'Synthesize thousands of papers into coherent literature reviews.' }
                ].map((s, i) => (
                  <div key={i} className="flex items-start space-x-4">
                    <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center mt-1">
                      <i className="fa-solid fa-check text-indigo-400 text-[10px]"></i>
                    </div>
                    <div>
                      <h4 className="font-bold text-white">{s.title}</h4>
                      <p className="text-sm text-slate-500">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-indigo-600/20 to-violet-600/20 rounded-[3rem] border border-white/10 flex items-center justify-center p-12">
                <div className="w-full h-full bg-slate-950 rounded-[2rem] border border-white/5 shadow-2xl overflow-hidden flex flex-col">
                  <div className="p-4 border-b border-white/5 flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                    <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="h-4 bg-slate-900 rounded-full w-3/4"></div>
                    <div className="h-4 bg-slate-900 rounded-full w-full"></div>
                    <div className="h-20 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 flex items-center justify-center">
                      <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Processing Solutions...</span>
                    </div>
                    <div className="h-4 bg-slate-900 rounded-full w-5/6"></div>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-6 -right-6 p-6 bg-indigo-600 rounded-2xl shadow-2xl animate-pulse">
                <i className="fa-solid fa-bolt text-2xl"></i>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enterprise */}
      <section id="enterprise" className="py-32 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6 tracking-tight">Built for the <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Modern Enterprise.</span></h2>
          <p className="text-slate-400 mb-12 leading-relaxed">Scale your document intelligence with confidence. DocIntel Pro provides the governance, security, and performance required by global organizations.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            {[
              { title: 'SSO & IAM Integration', desc: 'Seamlessly connect with Okta, Azure AD, and Google Workspace.' },
              { title: 'Dedicated Infrastructure', desc: 'Isolated compute and storage for maximum performance and security.' },
              { title: 'Custom LLM Fine-tuning', desc: 'Train models on your specific corporate vocabulary and style.' },
              { title: 'Advanced Audit Logs', desc: 'Complete transparency into every query and extraction performed.' }
            ].map((e, i) => (
              <div key={i} className="p-6 rounded-2xl border border-white/5 bg-white/5">
                <h4 className="font-bold text-white mb-2">{e.title}</h4>
                <p className="text-sm text-slate-500">{e.desc}</p>
              </div>
            ))}
          </div>
          
          <button 
            onClick={onGetStarted}
            className="mt-12 px-10 py-5 bg-white text-slate-950 rounded-2xl font-bold hover:bg-indigo-50 transition-all inline-flex items-center"
          >
            Contact Sales <i className="fa-solid fa-headset ml-3"></i>
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-3 mb-8 md:mb-0">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <i className="fa-solid fa-brain text-white text-sm"></i>
            </div>
            <span className="font-bold">DocIntel Pro</span>
          </div>
          <div className="flex space-x-8 text-sm text-slate-500 font-medium">
            <a href="#" className="hover:text-white transition-colors">Twitter</a>
            <a href="#" className="hover:text-white transition-colors">GitHub</a>
            <a href="#" className="hover:text-white transition-colors">LinkedIn</a>
            <a href="#" className="hover:text-white transition-colors">Documentation</a>
          </div>
        </div>
        <p className="text-center text-[10px] uppercase tracking-widest font-bold text-slate-700 mt-12">© 2024 DocIntel Pro Infrastructure. All rights reserved.</p>
      </footer>

      {/* Demo Modal */}
      {showDemo && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-slate-900 w-full max-w-5xl aspect-video rounded-[3rem] shadow-3xl border border-white/10 overflow-hidden relative animate-in zoom-in-95 duration-500">
            <button 
              onClick={() => setShowDemo(false)}
              className="absolute top-6 right-6 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white z-10 transition-colors"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
            <div className="w-full h-full flex flex-col items-center justify-center space-y-6">
               <div className="w-24 h-24 bg-indigo-600 rounded-full flex items-center justify-center text-white animate-pulse">
                  <i className="fa-solid fa-play text-3xl ml-1"></i>
               </div>
               <div className="text-center">
                  <h3 className="text-2xl font-bold mb-2">DocIntel Pro: Platform Overview</h3>
                  <p className="text-slate-400">Streaming high-fidelity demonstration...</p>
               </div>
               <div className="w-64 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 w-1/3 animate-[loading_3s_ease-in-out_infinite]"></div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
