import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Sparkles, Eye, EyeOff, AlertCircle, AtSign, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

export const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  // Clean handle string
  const handleClean = handle.replace(/^@/, '').trim();
  const isPasswordValid = password.length >= 8;
  const isHandleValid = /^[a-zA-Z0-9_-]{3,30}$/.test(handleClean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please provide your full name');
      return;
    }

    if (!isHandleValid) {
      setError('Channel handle must be 3-30 alphanumeric characters (underscores and hyphens allowed)');
      return;
    }

    if (!isPasswordValid) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name: name.trim(),
        handle: handleClean,
        email: email.trim(),
        password,
      });
      navigate('/', { replace: true });
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to create account. Email or handle may already be taken.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#09090b] px-4 py-12">
      <div className="w-full max-w-lg bg-[#121215] border border-[#27272a] rounded-3xl p-8 md:p-10 shadow-2xl relative overflow-hidden">
        {/* Ambient Glow */}
        <div className="absolute -top-16 -right-16 w-40 h-40 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <Link to="/" className="flex items-center gap-2.5 mb-4 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#2563eb] to-[#00d4ff] flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-white leading-none">
              AURORA<span className="text-[#00d4ff]">STREAM</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-white tracking-tight">Create Your Account</h1>
          <p className="text-xs text-[#71717a] mt-1">
            Join the distributed streaming ecosystem and provision your creator channel
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-3.5 rounded-xl bg-red-950/40 border border-red-900/50 flex items-center gap-3 text-red-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              placeholder="Sarah Connor"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isSubmitting}
              required
            />

            <Input
              label="Channel Handle"
              placeholder="sarahc"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              disabled={isSubmitting}
              leftIcon={<AtSign className="w-4 h-4 text-[#71717a]" />}
              required
            />
          </div>

          <Input
            label="Email Address"
            type="email"
            placeholder="sarah@aurora.stream"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isSubmitting}
            autoComplete="email"
            required
          />

          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Min. 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isSubmitting}
            autoComplete="new-password"
            required
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[#71717a] hover:text-white transition-colors cursor-pointer"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            }
          />

          {/* Validation Checklist */}
          <div className="flex flex-col gap-1 text-[11px] pt-1">
            <div className={`flex items-center gap-1.5 ${isPasswordValid ? 'text-emerald-400' : 'text-[#71717a]'}`}>
              <CheckCircle2 className="w-3 h-3" />
              <span>Password contains at least 8 characters</span>
            </div>
            <div className={`flex items-center gap-1.5 ${isHandleValid ? 'text-emerald-400' : 'text-[#71717a]'}`}>
              <CheckCircle2 className="w-3 h-3" />
              <span>Handle is 3-30 characters (letters, numbers, _, -)</span>
            </div>
          </div>

          <Button
            type="submit"
            variant="brand"
            size="lg"
            isLoading={isSubmitting}
            className="w-full mt-2 font-bold"
          >
            Create Account & Channel
          </Button>
        </form>

        {/* Footer */}
        <div className="mt-8 text-center border-t border-[#27272a] pt-4 text-xs text-[#71717a]">
          Already have an account?{' '}
          <Link to="/login" className="text-white hover:text-sky-400 font-semibold transition-colors">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};
