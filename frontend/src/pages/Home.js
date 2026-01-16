import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, Sparkles, Heart, MessageCircle, Share2 } from 'lucide-react';
import axios from 'axios';
import { Button } from "@/components/ui/button";
import ParticleLogo from '../components/ParticleLogo';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Home = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(location.state?.user || null);
  const [isAuthenticated, setIsAuthenticated] = useState(location.state?.user ? true : null);

  useEffect(() => {
    if (location.state?.user) return;
    
    const checkAuth = async () => {
      try {
        const response = await axios.get(`${API}/auth/me`, {
          withCredentials: true
        });
        
        if (response.data) {
          setUser(response.data);
          setIsAuthenticated(true);
        }
      } catch (error) {
        setIsAuthenticated(false);
        navigate('/login');
      }
    };

    checkAuth();
  }, [navigate, location]);

  const handleLogout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
      toast.success('Logged out successfully');
      navigate('/login');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-primary/10">
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white/70 backdrop-blur-xl border-b border-border sticky top-0 z-50"
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src="https://customer-assets.emergentagent.com/job_965505df-6bac-4c7f-9f28-fcbb0cd042ce/artifacts/puigo26z_file_00000000d76472068f734f3d08de7c24%20%281%29.png" 
              alt="Wivly" 
              className="w-12 h-12"
            />
            <h1 className="text-2xl font-bold text-foreground font-secondary">Wivly</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="font-semibold text-foreground">{user.name}</p>
              {user.username && <p className="text-sm text-muted-foreground">@{user.username}</p>}
            </div>
            <img 
              src={user.profile_image || user.picture || 'https://via.placeholder.com/150'} 
              alt={user.name}
              className="w-10 h-10 rounded-full border-2 border-primary"
            />
            <Button
              data-testid="logout-btn"
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="rounded-full"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </motion.header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-16"
        >
          <div className="w-full h-64 mb-8">
            <ParticleLogo logoUrl="https://customer-assets.emergentagent.com/job_965505df-6bac-4c7f-9f28-fcbb0cd042ce/artifacts/puigo26z_file_00000000d76472068f734f3d08de7c24%20%281%29.png" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4 font-secondary">
            Welcome Home, {user.name.split(' ')[0]}! 
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Your cozy corner of the internet awaits
          </p>
          
          {user.tags && user.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 justify-center mb-8">
              <span className="text-sm text-muted-foreground mr-2">Your interests:</span>
              {user.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-4 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </motion.div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            { icon: Heart, title: 'Connect', desc: 'Find like-minded people', color: 'text-rose-500' },
            { icon: MessageCircle, title: 'Share', desc: 'Express your thoughts', color: 'text-blue-500' },
            { icon: Share2, title: 'Discover', desc: 'Explore new content', color: 'text-emerald-500' }
          ].map((feature, idx) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + idx * 0.1 }}
              className="bg-white/60 backdrop-blur-xl border border-white/40 rounded-3xl p-8 text-center shadow-[0_8px_32px_rgba(74,64,54,0.05)] hover:shadow-[0_12px_48px_rgba(74,64,54,0.1)] transition-all duration-300"
              data-testid={`feature-${feature.title.toLowerCase()}`}
            >
              <feature.icon className={`w-12 h-12 ${feature.color} mx-auto mb-4`} />
              <h3 className="text-xl font-bold text-foreground mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Coming soon section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="bg-gradient-to-r from-primary/20 to-secondary/20 rounded-3xl p-12 text-center backdrop-blur-xl"
        >
          <Sparkles className="w-16 h-16 text-primary mx-auto mb-4" />
          <h3 className="text-3xl font-bold text-foreground mb-4 font-secondary">More Coming Soon</h3>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            We're building amazing features for you. Stay tuned for posts, stories, communities, and much more!
          </p>
        </motion.div>
      </main>
    </div>
  );
};

export default Home;