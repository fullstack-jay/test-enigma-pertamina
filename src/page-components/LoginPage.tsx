'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/src/store/authStore';
import { validateLogin } from '@/src/validators/loginValidator';
import { ShieldCheck, Eye, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string; general?: string }>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validateLogin(username, password);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      const result = await login(username, password);
      if (result.success) {
        router.push('/master-karyawan');
      } else {
        setErrors({ general: result.error || 'Login failed' });
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-black dark:to-slate-900 px-4">
      <div className="text-card-foreground flex flex-col gap-6 rounded-xl border py-6 z-30 w-full max-w-[380px] sm:max-w-[440px] lg:max-w-[440px] bg-white/90 dark:bg-[#161616]/90 backdrop-blur-xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] dark:shadow-[0_40px_80px_-15px_rgba(0,0,0,0.6)] animate-in fade-in zoom-in duration-1000 border-slate-100/50 dark:border-white/5 relative">
        {/* Card Header */}
        <div className="grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6 pt-10 sm:pt-12 lg:pt-14 pb-6 sm:pb-7 lg:pb-8 space-y-2 text-center">
          <div className="mx-auto w-14 h-14 sm:w-16 sm:h-16 bg-slate-900 dark:bg-white rounded-2xl flex items-center justify-center mb-4 sm:mb-6 shadow-2xl transition-transform hover:scale-110 duration-700">
            <ShieldCheck className="w-8 h-8 sm:w-10 sm:h-10 text-white dark:text-black" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tighter">
            Sign in
          </div>
          <div className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-medium px-4">
            Selamat datang di portal Master Karyawan
          </div>
        </div>

        {/* Card Content */}
        <div className="px-6 sm:px-8 lg:px-10 pb-10 sm:pb-12 lg:pb-14">
          <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
            {/* Email/Username Field */}
            <div className="space-y-2">
              <label
                className="flex items-center gap-2 font-medium select-none text-slate-500 dark:text-slate-400 ml-1 text-xs sm:text-sm"
                htmlFor="username"
              >
                Username
              </label>
              <input
                className={`file:text-foreground selection:bg-primary selection:text-primary-foreground w-full min-w-0 rounded-md border px-3 py-1 shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive bg-white dark:bg-[#0f0f0f] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 border-slate-200 dark:border-white/5 text-sm sm:text-base h-10 sm:h-11 ${
                  errors.username ? 'border-red-500' : ''
                }`}
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username"
              />
              {errors.username && (
                <p className="text-sm text-red-500 ml-1">{errors.username}</p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label
                  className="flex items-center gap-2 font-medium select-none text-slate-500 dark:text-slate-400 text-xs sm:text-sm"
                  htmlFor="password"
                >
                  Password
                </label>
              </div>
              <div className="relative">
                <input
                  className={`file:text-foreground selection:bg-primary selection:text-primary-foreground w-full min-w-0 rounded-md border px-3 py-1 shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive bg-white dark:bg-[#0f0f0f] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 pr-12 border-slate-200 dark:border-white/5 text-sm sm:text-base h-10 sm:h-11 ${
                    errors.password ? 'border-red-500' : ''
                  }`}
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-red-500 ml-1">{errors.password}</p>
              )}
            </div>

            {/* General Error Message */}
            {errors.general && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                {errors.general}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive px-4 py-2 has-[>svg]:px-3 w-full h-11 sm:h-12 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white shadow-xl shadow-slate-200 dark:shadow-indigo-500/20 mt-3 sm:mt-4 rounded-xl transition-all text-sm sm:text-base disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm sm:text-base">Memproses...</span>
                </>
              ) : (
                <span className="text-sm sm:text-base">Lanjutkan</span>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-8 sm:mt-10 lg:mt-12 pt-6 sm:pt-8 lg:pt-8 border-t border-slate-100 dark:border-white/5 text-center">
            <p className="text-[9px] sm:text-[10px] text-slate-400 dark:text-slate-500 font-bold tracking-[0.3em] uppercase">
              © 2026 Master Karyawan System.
            </p>
            <p className="text-[9px] sm:text-[10px] text-slate-400 dark:text-slate-500 font-bold tracking-[0.3em] uppercase">
              All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
