import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, Calendar, AtSign, Image, Tag, ChevronRight, ChevronLeft, Eye, EyeOff } from 'lucide-react';
import axios from 'axios';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AVAILABLE_TAGS = [
  'Technology', 'Art', 'Music', 'Sports', 'Travel', 'Food',
  'Fashion', 'Gaming', 'Photography', 'Books', 'Fitness', 'Movies'
];

const Signup = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    dob: '',
    username: '',
    profile_image: '',
    tags: []
  });

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleTag = (tag) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag]
    }));
  };

  const handleNext = () => {
    if (currentStep === 1 && !formData.full_name) {
      toast.error('Please enter your name');
      return;
    }
    if (currentStep === 2 && (!formData.email || !formData.password)) {
      toast.error('Please enter email and password');
      return;
    }
    if (currentStep === 3 && !formData.username) {
      toast.error('Please enter a username');
      return;
    }
    setCurrentStep(prev => Math.min(prev + 1, 4));
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (formData.tags.length === 0) {
      toast.error('Please select at least one tag');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/auth/signup`, formData, {
        withCredentials: true
      });

      if (response.data.user) {
        toast.success('Account created successfully!');
        navigate('/home', { state: { user: response.data.user } });
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + '/home';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const slideVariants = {
    enter: (direction) => ({ x: direction > 0 ? 300 : -300, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (direction) => ({ x: direction < 0 ? 300 : -300, opacity: 0 })
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/30 to-primary/10 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl"
      >
        <div className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-3xl shadow-[0_20px_60px_-15px_rgba(74,64,54,0.2)] p-8 md:p-12">
          {/* Header */}
          <div className="text-center mb-8">
            <img 
              src="https://customer-assets.emergentagent.com/job_965505df-6bac-4c7f-9f28-fcbb0cd042ce/artifacts/puigo26z_file_00000000d76472068f734f3d08de7c24%20%281%29.png" 
              alt="Wivly" 
              className="w-20 h-20 mx-auto mb-4"
            />
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2 font-secondary">Join Wivly</h1>
            <p className="text-muted-foreground">Create your account in a few steps</p>
          </div>

          {/* Progress indicator */}
          <div className="flex justify-center gap-2 mb-8">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`h-2 rounded-full transition-all duration-300 ${
                  step === currentStep ? 'w-12 bg-primary' : step < currentStep ? 'w-8 bg-primary/60' : 'w-8 bg-muted'
                }`}
              />
            ))}
          </div>

          {/* Form steps */}
          <div className="min-h-[300px] relative overflow-hidden">
            <AnimatePresence mode="wait" custom={currentStep}>
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  custom={currentStep}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <h2 className="text-2xl font-semibold text-foreground mb-2">Welcome!</h2>
                    <p className="text-muted-foreground">Let's start with your name</p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="full_name" className="text-sm font-semibold">Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        id="full_name"
                        data-testid="signup-fullname-input"
                        placeholder="John Doe"
                        value={formData.full_name}
                        onChange={(e) => handleChange('full_name', e.target.value)}
                        className="pl-10 h-12 rounded-xl bg-input/50 border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  custom={currentStep}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <h2 className="text-2xl font-semibold text-foreground mb-2">Credentials</h2>
                    <p className="text-muted-foreground">Your email and password</p>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm font-semibold">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          id="email"
                          data-testid="signup-email-input"
                          type="email"
                          placeholder="you@example.com"
                          value={formData.email}
                          onChange={(e) => handleChange('email', e.target.value)}
                          className="pl-10 h-12 rounded-xl bg-input/50 border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password" className="text-sm font-semibold">Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          id="password"
                          data-testid="signup-password-input"
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          value={formData.password}
                          onChange={(e) => handleChange('password', e.target.value)}
                          className="pl-10 pr-10 h-12 rounded-xl bg-input/50 border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  custom={currentStep}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <h2 className="text-2xl font-semibold text-foreground mb-2">About You</h2>
                    <p className="text-muted-foreground">Tell us a bit more</p>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="username" className="text-sm font-semibold">Username</Label>
                      <div className="relative">
                        <AtSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          id="username"
                          data-testid="signup-username-input"
                          placeholder="johndoe"
                          value={formData.username}
                          onChange={(e) => handleChange('username', e.target.value)}
                          className="pl-10 h-12 rounded-xl bg-input/50 border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="dob" className="text-sm font-semibold">Date of Birth (optional)</Label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          id="dob"
                          data-testid="signup-dob-input"
                          type="date"
                          value={formData.dob}
                          onChange={(e) => handleChange('dob', e.target.value)}
                          className="pl-10 h-12 rounded-xl bg-input/50 border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 4 && (
                <motion.div
                  key="step4"
                  custom={currentStep}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <h2 className="text-2xl font-semibold text-foreground mb-2">Personalize</h2>
                    <p className="text-muted-foreground">Choose your interests</p>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="profile_image" className="text-sm font-semibold">Profile Image URL (optional)</Label>
                      <div className="relative">
                        <Image className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          id="profile_image"
                          data-testid="signup-profile-image-input"
                          placeholder="https://example.com/photo.jpg"
                          value={formData.profile_image}
                          onChange={(e) => handleChange('profile_image', e.target.value)}
                          className="pl-10 h-12 rounded-xl bg-input/50 border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-sm font-semibold flex items-center gap-2">
                        <Tag className="w-4 h-4" />
                        Favorite Tags (select at least 1)
                      </Label>
                      <div className="flex flex-wrap gap-2">
                        {AVAILABLE_TAGS.map((tag) => (
                          <Badge
                            key={tag}
                            data-testid={`tag-${tag.toLowerCase()}`}
                            onClick={() => toggleTag(tag)}
                            className={`cursor-pointer px-4 py-2 rounded-full font-medium transition-all duration-200 ${
                              formData.tags.includes(tag)
                                ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                                : 'bg-secondary/20 text-secondary-foreground hover:bg-secondary/30'
                            }`}
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Navigation buttons */}
          <div className="flex gap-3 mt-8">
            {currentStep > 1 && (
              <Button
                data-testid="signup-back-btn"
                onClick={handleBack}
                variant="outline"
                className="flex-1 h-12 rounded-full border-2 border-border hover:border-primary hover:bg-primary/5 font-semibold"
              >
                <ChevronLeft className="w-5 h-5 mr-1" />
                Back
              </Button>
            )}
            
            {currentStep < 4 ? (
              <Button
                data-testid="signup-next-btn"
                onClick={handleNext}
                className="flex-1 h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Next
                <ChevronRight className="w-5 h-5 ml-1" />
              </Button>
            ) : (
              <Button
                data-testid="signup-submit-btn"
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg hover:shadow-xl transition-all duration-300"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>
            )}
          </div>

          {currentStep === 1 && (
            <>
              <div className="relative mt-6">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="bg-white/70 px-4 text-muted-foreground font-medium">Or continue with</span>
                </div>
              </div>

              <Button
                data-testid="google-signup-btn"
                onClick={handleGoogleSignup}
                variant="outline"
                className="w-full h-12 rounded-full border-2 border-border hover:border-primary hover:bg-primary/5 font-semibold mt-4"
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Sign up with Google
              </Button>
            </>
          )}

          <div className="text-center mt-6">
            <p className="text-sm text-muted-foreground">
              Already have an account?{' '}
              <button
                onClick={() => navigate('/login')}
                className="text-primary hover:text-primary/80 font-semibold"
                data-testid="goto-login-link"
              >
                Sign in
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Signup;