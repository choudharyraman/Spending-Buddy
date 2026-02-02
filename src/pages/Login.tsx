
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Mail, Lock, User, ArrowRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const Login = () => {
    const [activeTab, setActiveTab] = useState<'signin' | 'register'>('signin');
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [displayName, setDisplayName] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const { signIn, signUp, signInWithGoogle, session, loading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading && session) {
            navigate("/");
        }
    }, [session, loading, navigate]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            if (activeTab === 'signin') {
                await signIn(email, password);
            } else {
                await signUp(email, password, displayName);
            }
        } catch (err: any) {
            console.error("Submission error:", err);
            toast.error(err.message || "Authentication failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden font-sans bg-[#0c0c0e]">
            {/* Liquid Background */}
            <div className="absolute inset-0 z-0 scale-105 animate-fluid-drift opacity-70">
                <img
                    src="/liquid-bg.png"
                    alt="Liquid Background"
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0c0c0e]/40 to-[#0c0c0e]" />
            </div>

            <div className="relative z-10 w-full max-w-[380px] px-6 flex flex-col justify-center min-h-screen">
                <div className="glass-card w-full rounded-[2rem] p-5 bg-white/[0.02] backdrop-blur-[40px] border border-white/10 shadow-2xl animate-in fade-in duration-700">

                    {/* Brand Identity */}
                    <div className="text-center mb-4 pt-1">
                        <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-primary via-primary/80 to-primary/60 shadow-lg mb-2">
                            <Sparkles className="w-5 h-5 text-white animate-pulse" />
                        </div>
                        <h1 className="text-xl font-bold text-white tracking-tighter">Spending Story</h1>
                        <p className="text-white/20 text-[8px] uppercase tracking-[0.2em] font-medium">Reflect • Understand • Evolve</p>
                    </div>

                    {/* Tab Switcher */}
                    <div className="relative flex p-0.5 bg-white/5 rounded-lg mb-4 border border-white/5 mx-2">
                        <div
                            className={cn(
                                "absolute inset-y-0.5 w-[calc(50%-2px)] bg-white/10 backdrop-blur-md rounded-md transition-all duration-300",
                                activeTab === 'register' ? "translate-x-full" : "translate-x-0"
                            )}
                        />
                        <button onClick={() => setActiveTab('signin')} className={cn("relative z-10 flex-1 py-1.5 text-[10px] font-black tracking-widest transition-colors", activeTab === 'signin' ? "text-white" : "text-white/30")}>LOGIN</button>
                        <button onClick={() => setActiveTab('register')} className={cn("relative z-10 flex-1 py-1.5 text-[10px] font-black tracking-widest transition-colors", activeTab === 'register' ? "text-white" : "text-white/30")}>JOIN</button>
                    </div>

                    {/* Form Content */}
                    <form onSubmit={handleSubmit} className="space-y-2.5 px-2">
                        {activeTab === 'register' && (
                            <div className="relative group animate-in slide-in-from-left-2 duration-300">
                                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                                <Input
                                    type="text"
                                    placeholder="Full Name"
                                    value={displayName}
                                    onChange={(e) => setDisplayName(e.target.value)}
                                    required
                                    className="h-10 pl-10 bg-white/[0.03] border-white/5 rounded-xl text-xs text-white placeholder:text-white/15 focus:bg-white/[0.05] transition-all"
                                />
                            </div>
                        )}

                        <div className="relative group">
                            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                            <Input
                                type="email"
                                placeholder="Email Address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="h-10 pl-10 bg-white/[0.03] border-white/5 rounded-xl text-xs text-white placeholder:text-white/15 focus:bg-white/[0.05] transition-all"
                            />
                        </div>

                        <div className="relative group">
                            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                            <Input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="h-10 pl-10 bg-white/[0.03] border-white/5 rounded-xl text-xs text-white placeholder:text-white/15 focus:bg-white/[0.05] transition-all"
                            />
                        </div>

                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full h-11 bg-white text-black hover:bg-white/90 rounded-xl font-bold text-sm shadow-xl active:scale-95 transition-all group mt-2"
                        >
                            {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <span className="flex items-center">
                                    {activeTab === 'signin' ? 'LOG IN' : 'JOIN NOW'}
                                    <ArrowRight className="w-3.5 h-3.5 ml-2 group-hover:translate-x-1 transition-transform" />
                                </span>
                            )}
                        </Button>
                    </form>

                    {/* Divider */}
                    <div className="relative my-4">
                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
                        <div className="relative flex justify-center text-[7px] font-black uppercase tracking-[0.4em] text-white/10">OR</div>
                    </div>

                    <Button
                        variant="outline"
                        className="w-full h-10 bg-white/[0.02] border-white/10 hover:bg-white/5 text-white rounded-xl transition-all mx-auto max-w-[calc(100%-1rem)] flex"
                        onClick={signInWithGoogle}
                        disabled={isLoading}
                    >
                        <svg className="mr-2 h-3.5 w-3.5" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path></svg>
                        <span className="text-[10px] font-black tracking-widest">GOOGLE ACCOUNT</span>
                    </Button>

                    <p className="text-center text-[7px] text-white/10 mt-5 uppercase tracking-[0.2em] font-bold">Secure • Private • Encrypted</p>
                </div>
            </div>

            <style>{`
        @keyframes fluid-drift {
          0%, 100% { transform: scale(1.05) translate(0, 0); }
          50% { transform: scale(1.1) translate(-1%, -1%); }
        }
        .animate-fluid-drift {
          animation: fluid-drift 30s ease-in-out infinite;
        }
        .glass-card {
          box-shadow: 0 40px 100px -20px rgba(0, 0, 0, 0.8), inset 0 0 0 1px rgba(255,255,255,0.05);
        }
      `}</style>
        </div>
    );
};

export default Login;
