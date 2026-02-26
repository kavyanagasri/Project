
import React, { useState } from 'react';
import { UserRole, User } from '../types';

interface AuthGatewayProps {
  onLogin: (user?: Partial<User>) => void;
  onBack?: () => void;
}

const AuthGateway: React.FC<AuthGatewayProps> = ({ onLogin, onBack }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.USER);
  const [isLoading, setIsLoading] = useState(false);
  const [view, setView] = useState<'login' | 'register' | 'forgot'>('login');
  const [resetSent, setResetSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeDoc, setActiveDoc] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(false);

  const validateEmail = (email: string) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (view === 'forgot') {
      if (!validateEmail(email)) {
        setError('Please enter a valid email address');
        return;
      }
      setIsLoading(true);
      setTimeout(() => {
        setResetSent(true);
        setIsLoading(false);
      }, 1500);
      return;
    }

    if (view === 'register') {
      if (name.trim().length < 2) {
        setError('Full name must be at least 2 characters');
        return;
      }
      if (!validateEmail(email)) {
        setError('Please enter a valid email address');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters long');
        return;
      }
      if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])/.test(password)) {
        setError('Password must contain at least one uppercase letter, one lowercase letter, and one number');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
    }

    if (view === 'login') {
      const trimmedEmail = email.trim();
      if (!trimmedEmail) {
        setError('Email address is required');
        return;
      }
      if (!validateEmail(trimmedEmail)) {
        setError('Please enter a valid corporate email address');
        return;
      }
      if (!password) {
        setError('Password is required');
        return;
      }
      if (password.length < 8) {
        setError('Invalid password format. Passwords are at least 8 characters.');
        return;
      }
    }

    setIsLoading(true);
    
    // Simulate API Auth
    setTimeout(() => {
      onLogin({
        name: view === 'login' ? 'Alex Rivera' : name,
        email: email,
        role: view === 'login' ? UserRole.ADMIN : role,
      });
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Back Button */}
      <button 
        onClick={onBack}
        className="absolute top-8 left-8 z-50 flex items-center space-x-2 text-blue-500 hover:text-blue-400 transition-colors font-bold text-sm"
      >
        <i className="fa-solid fa-arrow-left"></i>
        <span>Back to Home</span>
      </button>

      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-600 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[2.5rem] shadow-2xl overflow-hidden relative z-10 animate-in zoom-in-95 duration-500">
        {/* Left Side: Brand & Visuals */}
        <div className="hidden lg:flex bg-slate-900 p-12 flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
            <div className="grid grid-cols-8 gap-4 p-8">
              {Array.from({ length: 32 }).map((_, i) => (
                <div key={i} className="h-12 w-1 bg-white/20 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}></div>
              ))}
            </div>
          </div>
          
          <div className="relative z-20">
            <div className="flex items-center space-x-3 mb-8">
              <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <i className="fa-solid fa-brain text-white text-2xl"></i>
              </div>
              <span className="text-2xl font-bold text-white tracking-tight">DocIntel<span className="text-indigo-400">Pro</span></span>
            </div>
            
            <h2 className="text-4xl font-bold text-white leading-tight mb-6">
              Unlock the <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Semantic Value</span> of your Documents.
            </h2>
            <p className="text-slate-400 text-lg leading-relaxed max-w-sm">
              An enterprise-grade GenAI platform for RAG-based document intelligence, automated extraction, and real-time semantic query answering.
            </p>
          </div>

          <div className="relative z-20">
            <div className="flex -space-x-3 mb-4">
              {[1, 2, 3, 4].map((i) => (
                <img 
                  key={i}
                  src={`https://picsum.photos/seed/${i + 20}/100/100`} 
                  className="w-10 h-10 rounded-full border-2 border-slate-900"
                  alt="user"
                />
              ))}
              <div className="w-10 h-10 rounded-full bg-indigo-600 border-2 border-slate-900 flex items-center justify-center text-xs font-bold text-white">
                +2k
              </div>
            </div>
            <p className="text-sm text-slate-500 font-medium">Trusted by analysts at leading research firms.</p>
          </div>
        </div>

        {/* Right Side: Auth Forms */}
        <div className="p-8 md:p-16 flex flex-col justify-center">
          <div className="mb-10 text-center lg:text-left">
            <h3 className="text-3xl font-bold text-slate-900 mb-2">
              {view === 'login' ? 'Welcome Back' : view === 'register' ? 'Get Started' : 'Reset Password'}
            </h3>
            <p className="text-slate-500">
              {view === 'login' 
                ? 'Please enter your credentials to access your workspace.' 
                : view === 'register' 
                  ? 'Create your secure account to start processing documents.'
                  : 'Enter your email address and we\'ll send you a recovery link.'}
            </p>
          </div>

          {view === 'forgot' && resetSent ? (
            <div className="text-center space-y-6 animate-in fade-in zoom-in-95 duration-500">
              <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-3xl">
                <i className="fa-solid fa-paper-plane"></i>
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-bold text-slate-900">Recovery Link Sent!</h4>
                <p className="text-slate-500 text-sm">We've sent a password reset link to <span className="font-bold text-slate-800">{email}</span>. Please check your inbox.</p>
              </div>
              <button 
                onClick={() => { setView('login'); setResetSent(false); }}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-xl transition-all"
              >
                Return to Sign In
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {view === 'register' && (
                <div className="animate-in slide-in-from-top-2 duration-300">
                  <label className="block text-xs font-bold text-black uppercase mb-2 ml-1">Full Name</label>
                  <div className="relative">
                    <i className="fa-solid fa-user absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={`w-full pl-12 pr-4 py-4 bg-slate-50 border rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all text-black ${
                        error && (error.toLowerCase().includes('name')) ? 'border-rose-500 ring-2 ring-rose-100' : 'border-slate-200'
                      }`}
                      placeholder="John Doe"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-black uppercase mb-2 ml-1">Email Address</label>
                <div className="relative">
                  <i className="fa-solid fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full pl-12 pr-4 py-4 bg-slate-50 border rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all text-black ${
                      error && (error.toLowerCase().includes('email')) ? 'border-rose-500 ring-2 ring-rose-100' : 'border-slate-200'
                    }`}
                    placeholder="name@company.com"
                  />
                </div>
              </div>

              {view !== 'forgot' && (
                <div>
                  <div className="flex justify-between items-center mb-2 ml-1">
                    <label className="block text-xs font-bold text-black uppercase">Password</label>
                    {view === 'login' && (
                      <button 
                        type="button" 
                        onClick={() => setView('forgot')}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
                      >
                        Forgot?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <i className="fa-solid fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                    <input
                      required
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`w-full pl-12 pr-4 py-4 bg-slate-50 border rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all text-black ${
                        error && (error.toLowerCase().includes('password')) ? 'border-rose-500 ring-2 ring-rose-100' : 'border-slate-200'
                      }`}
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              )}

              {view === 'login' && (
                <div className="flex items-center justify-between px-1">
                  <label className="flex items-center space-x-2 cursor-pointer group">
                    <div className="relative flex items-center">
                      <input 
                        type="checkbox" 
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="peer sr-only" 
                      />
                      <div className="w-5 h-5 border-2 border-slate-200 rounded-md bg-white peer-checked:bg-indigo-600 peer-checked:border-indigo-600 transition-all"></div>
                      <i className="fa-solid fa-check absolute text-[10px] text-white left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 peer-checked:opacity-100 transition-opacity"></i>
                    </div>
                    <span className="text-xs font-bold text-slate-500 group-hover:text-slate-700 transition-colors">Remember this device</span>
                  </label>
                </div>
              )}

              {view === 'register' && (
                <div className="animate-in slide-in-from-top-2 duration-300">
                  <label className="block text-xs font-bold text-black uppercase mb-2 ml-1">Confirm Password</label>
                  <div className="relative">
                    <i className="fa-solid fa-shield-check absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                    <input
                      required
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all text-black"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              )}

              {error && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold rounded-xl flex items-center animate-in shake duration-300">
                  <i className="fa-solid fa-triangle-exclamation mr-2"></i>
                  {error}
                </div>
              )}

              {view === 'register' && (
                <div className="animate-in slide-in-from-top-2 duration-300">
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-3 ml-1">Initial Access Role</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(Object.keys(UserRole) as Array<keyof typeof UserRole>).map((roleKey) => (
                      <button
                        key={roleKey}
                        type="button"
                        onClick={() => setRole(UserRole[roleKey])}
                        className={`py-3 px-1 text-[10px] font-bold uppercase tracking-wider rounded-xl border transition-all ${
                          role === UserRole[roleKey] 
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100' 
                            : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
                        }`}
                      >
                        {roleKey}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                disabled={isLoading}
                type="submit"
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-2xl font-bold shadow-xl shadow-indigo-200 transition-all flex items-center justify-center space-x-2 mt-4"
              >
                {isLoading ? (
                  <i className="fa-solid fa-circle-notch fa-spin text-xl"></i>
                ) : (
                  <>
                    <span>
                      {view === 'login' 
                        ? 'Sign In to Workspace' 
                        : view === 'register' 
                          ? 'Create My Account' 
                          : 'Send Recovery Link'}
                    </span>
                    <i className="fa-solid fa-arrow-right-long ml-2"></i>
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-8 text-center">
            <p className="text-slate-500 text-sm">
              {view === 'login' 
                ? "Don't have an account?" 
                : view === 'register' 
                  ? "Already have an account?" 
                  : "Remembered your password?"}{' '}
              <button 
                onClick={() => {
                  if (view === 'login') setView('register');
                  else setView('login');
                  setResetSent(false);
                }}
                className="text-indigo-600 font-bold hover:underline ml-1"
              >
                {view === 'login' ? 'Register Now' : 'Sign In'}
              </button>
            </p>
          </div>
        </div>
      </div>
      
      {/* Footer Links */}
      <div className="absolute bottom-8 left-0 w-full flex justify-center space-x-8 text-slate-500 text-xs font-medium z-10">
        <button onClick={() => setActiveDoc('privacy')} className="hover:text-white transition-colors">Privacy Policy</button>
        <button onClick={() => setActiveDoc('terms')} className="hover:text-white transition-colors">Terms of Service</button>
        <button onClick={() => setActiveDoc('licensing')} className="hover:text-white transition-colors">Enterprise Licensing</button>
        <button onClick={() => setActiveDoc('api')} className="hover:text-white transition-colors">API Documentation</button>
      </div>

      {/* Document Modal */}
      {activeDoc && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-3xl max-h-[80vh] rounded-[2rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h4 className="text-xl font-bold text-slate-900 capitalize">
                {activeDoc.replace('-', ' ')} {activeDoc === 'api' ? 'Documentation' : ''}
              </h4>
              <button 
                onClick={() => setActiveDoc(null)}
                className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <div className="p-8 overflow-y-auto text-slate-600 space-y-6">
              {activeDoc === 'privacy' && (
                <div className="space-y-4">
                  <p className="font-bold text-slate-800">1. Data Collection</p>
                  <p>We collect only the minimum data required to provide our document intelligence services. This includes account information and the documents you upload for processing.</p>
                  <p className="font-bold text-slate-800">2. Data Security</p>
                  <p>All documents are encrypted at rest using AES-256 and in transit via TLS 1.3. We do not use your private data to train our foundational models without explicit enterprise consent.</p>
                  <p className="font-bold text-slate-800">3. Compliance</p>
                  <p>DocIntel Pro is SOC2 Type II compliant and adheres to GDPR and CCPA regulations regarding data portability and the right to be forgotten.</p>
                </div>
              )}
              {activeDoc === 'terms' && (
                <div className="space-y-4">
                  <p className="font-bold text-slate-800">1. Acceptable Use</p>
                  <p>Users agree not to use the platform for processing illegal content or attempting to reverse-engineer the underlying AI models.</p>
                  <p className="font-bold text-slate-800">2. Service Availability</p>
                  <p>We strive for 99.9% uptime. Scheduled maintenance will be communicated at least 24 hours in advance.</p>
                  <p className="font-bold text-slate-800">3. Intellectual Property</p>
                  <p>You retain all rights to the documents you upload. DocIntel Pro retains rights to the platform interface, proprietary algorithms, and brand assets.</p>
                </div>
              )}
              {activeDoc === 'licensing' && (
                <div className="space-y-4">
                  <p className="font-bold text-slate-800">Enterprise Tier</p>
                  <p>Designed for large-scale operations requiring custom LLM fine-tuning, on-premise deployment options, and dedicated support engineering.</p>
                  <p className="font-bold text-slate-800">SLA Guarantees</p>
                  <p>Enterprise licenses include a 99.95% uptime SLA and 4-hour response time for critical incidents.</p>
                  <p className="font-bold text-slate-800">Volume Discounts</p>
                  <p>Custom pricing is available for organizations processing over 100,000 pages per month.</p>
                </div>
              )}
              {activeDoc === 'api' && (
                <div className="space-y-4">
                  <p className="font-bold text-slate-800">RESTful API Overview</p>
                  <p>Integrate DocIntel Pro directly into your existing workflows using our high-performance API endpoints.</p>
                  <p className="font-bold text-slate-800">Authentication</p>
                  <p>All requests must include a Bearer token in the Authorization header. Tokens can be generated in the Admin Settings panel.</p>
                  <p className="font-bold text-slate-800">Rate Limits</p>
                  <p>Standard accounts are limited to 60 requests per minute. Enterprise accounts feature custom rate limits based on provisioned capacity.</p>
                </div>
              )}
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button 
                onClick={() => setActiveDoc(null)}
                className="px-6 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuthGateway;
