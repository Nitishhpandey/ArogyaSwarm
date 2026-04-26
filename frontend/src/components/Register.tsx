import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Icons } from './ui/Icons';

const ROLE_OPTIONS = [
  { value: 'patient', label: 'Patient', icon: Icons.CircleUser, color: '#10B981', desc: 'Access your health records' },
  { value: 'doctor', label: 'Doctor', icon: Icons.Stethoscope, color: '#3B82F6', desc: 'Manage patients & consultations' },
  { value: 'asha_worker', label: 'ASHA Worker', icon: Icons.Heart, color: '#F59E0B', desc: 'Community health operations' },
];

const Register: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [step, setStep] = useState<1 | 2>(1);
  const [formData, setFormData] = useState({
    email: '', password: '', confirmPassword: '',
    first_name: '', last_name: '', phone: '', role: 'patient',
    license_number: '', specialization: '', worker_id: '', assigned_area: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleRoleSelect = (role: string) => {
    setFormData({ ...formData, role });
    setError('');
  };

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.first_name || !formData.last_name || !formData.email) {
      setError('Please fill in all required fields'); return;
    }
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (formData.password !== formData.confirmPassword) { setError('Passwords do not match'); return; }
    if (formData.password.length < 8) { setError('Password must be at least 8 characters'); return; }

    setIsLoading(true);
    try {
      const sanitizePhone = (p: string) => p.replace(/[^\d+]/g, '');
      const registrationData: any = {
        email: formData.email, password: formData.password,
        first_name: formData.first_name, last_name: formData.last_name,
        phone: formData.phone ? sanitizePhone(formData.phone) : undefined,
        role: formData.role,
      };
      if (formData.role === 'doctor' && formData.license_number) {
        registrationData.license_number = formData.license_number;
        registrationData.specialization = formData.specialization;
      } else if (formData.role === 'asha_worker' && formData.worker_id) {
        registrationData.worker_id = formData.worker_id;
        registrationData.assigned_area = formData.assigned_area;
      } else if (formData.role === 'patient') {
        registrationData.patient_number = `PAT-${Math.floor(100000 + Math.random() * 900000)}`;
      }
      await register(registrationData);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const passwordStrength = (() => {
    const p = formData.password;
    if (!p) return { level: 0, label: '', color: '' };
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    if (score <= 1) return { level: 1, label: 'Weak', color: '#EF4444' };
    if (score === 2) return { level: 2, label: 'Fair', color: '#F59E0B' };
    if (score === 3) return { level: 3, label: 'Good', color: '#3B82F6' };
    return { level: 4, label: 'Strong', color: '#10B981' };
  })();

  const inputClass = "w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50";
  const inputStyle = { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden py-8" style={{ background: '#050505' }}>
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-15%] right-[-10%] w-[500px] h-[500px] rounded-full opacity-15" style={{ background: 'radial-gradient(circle, #10B981 0%, transparent 70%)' }} />
        <div className="absolute bottom-[-15%] left-[-10%] w-[500px] h-[500px] rounded-full opacity-15" style={{ background: 'radial-gradient(circle, #3B82F6 0%, transparent 70%)' }} />
        <div className="absolute top-[50%] left-[50%] w-[300px] h-[300px] rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #F59E0B 0%, transparent 70%)' }} />
      </div>

      <div className="relative z-10 w-full max-w-lg mx-4">
        {/* Brand */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-3" style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(59,130,246,0.2))', border: '1px solid rgba(255,255,255,0.1)' }}>
            <Icons.UserPlus className="w-7 h-7 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Join Arogya<span className="text-emerald-400">Swarm</span></h1>
          <p className="text-sm mt-1" style={{ color: '#9ca3af' }}>Create your healthcare account</p>
        </div>

        {/* Card */}
        <div className="backdrop-blur-xl rounded-2xl p-8" style={{ background: 'rgba(15,17,21,0.8)', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 25px 50px rgba(0,0,0,0.5)' }}>

          {/* Step Indicator */}
          <div className="flex items-center gap-3 mb-6">
            {[1, 2].map(s => (
              <React.Fragment key={s}>
                <div className={`flex items-center gap-2 ${step >= s ? 'text-blue-400' : ''}`} style={{ color: step >= s ? undefined : '#6b7280' }}>
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{
                    background: step >= s ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${step >= s ? 'rgba(59,130,246,0.4)' : 'rgba(255,255,255,0.08)'}`,
                    color: step >= s ? '#60A5FA' : '#6b7280',
                  }}>{step > s ? '✓' : s}</div>
                  <span className="text-xs font-semibold">{s === 1 ? 'Profile' : 'Security'}</span>
                </div>
                {s < 2 && <div className="flex-1 h-px" style={{ background: step > 1 ? 'rgba(59,130,246,0.3)' : 'rgba(255,255,255,0.08)' }} />}
              </React.Fragment>
            ))}
          </div>

          {/* Success */}
          {success && (
            <div className="flex items-center gap-3 px-4 py-4 rounded-xl mb-4" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
              <Icons.CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div><p className="text-sm font-semibold text-emerald-400">Account Created!</p><p className="text-xs" style={{ color: '#9ca3af' }}>Redirecting to login...</p></div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl mb-4 text-sm" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
              <Icons.AlertCircle className="w-4 h-4 shrink-0" />{error}
            </div>
          )}

          {/* STEP 1: Profile */}
          {step === 1 && (
            <form onSubmit={handleStep1} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#9ca3af' }}>First Name *</label>
                  <div className="relative">
                    <Icons.CircleUser className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#6b7280' }} />
                    <input name="first_name" required value={formData.first_name} onChange={handleChange} className={inputClass} style={inputStyle} placeholder="Rajesh" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#9ca3af' }}>Last Name *</label>
                  <div className="relative">
                    <Icons.CircleUser className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#6b7280' }} />
                    <input name="last_name" required value={formData.last_name} onChange={handleChange} className={inputClass} style={inputStyle} placeholder="Sharma" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#9ca3af' }}>Email *</label>
                <div className="relative">
                  <Icons.MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#6b7280' }} />
                  <input name="email" type="email" required value={formData.email} onChange={handleChange} className={inputClass} style={inputStyle} placeholder="rajesh@example.com" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#9ca3af' }}>Phone</label>
                <div className="relative">
                  <Icons.Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#6b7280' }} />
                  <input name="phone" type="tel" value={formData.phone} onChange={handleChange} className={inputClass} style={inputStyle} placeholder="+91 98765 43210" />
                </div>
              </div>

              {/* Role Selection */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#9ca3af' }}>Select Your Role *</label>
                <div className="grid grid-cols-3 gap-3">
                  {ROLE_OPTIONS.map(r => (
                    <button key={r.value} type="button" onClick={() => handleRoleSelect(r.value)}
                      className="p-3 rounded-xl text-center transition-all hover:scale-[1.03] active:scale-[0.97]"
                      style={{
                        background: formData.role === r.value ? `${r.color}15` : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${formData.role === r.value ? `${r.color}40` : 'rgba(255,255,255,0.06)'}`,
                      }}>
                      <r.icon className="w-5 h-5 mx-auto mb-1.5" style={{ color: formData.role === r.value ? r.color : '#6b7280' }} />
                      <div className="text-xs font-bold" style={{ color: formData.role === r.value ? r.color : '#9ca3af' }}>{r.label}</div>
                      <div className="text-[10px] mt-0.5" style={{ color: '#6b7280' }}>{r.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Conditional Role Fields */}
              {formData.role === 'doctor' && (
                <div className="grid grid-cols-2 gap-3 p-3 rounded-xl" style={{ background: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.1)' }}>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: '#60A5FA' }}>License No.</label>
                    <input name="license_number" value={formData.license_number} onChange={handleChange} className="w-full px-3 py-2 rounded-lg text-sm text-white placeholder-gray-600 bg-transparent focus:outline-none" style={{ border: '1px solid rgba(59,130,246,0.15)' }} placeholder="DOC-12345" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: '#60A5FA' }}>Specialization</label>
                    <input name="specialization" value={formData.specialization} onChange={handleChange} className="w-full px-3 py-2 rounded-lg text-sm text-white placeholder-gray-600 bg-transparent focus:outline-none" style={{ border: '1px solid rgba(59,130,246,0.15)' }} placeholder="Cardiology" />
                  </div>
                </div>
              )}

              {formData.role === 'asha_worker' && (
                <div className="grid grid-cols-2 gap-3 p-3 rounded-xl" style={{ background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.1)' }}>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: '#FBBF24' }}>Worker ID</label>
                    <input name="worker_id" value={formData.worker_id} onChange={handleChange} className="w-full px-3 py-2 rounded-lg text-sm text-white placeholder-gray-600 bg-transparent focus:outline-none" style={{ border: '1px solid rgba(245,158,11,0.15)' }} placeholder="ASHA-001" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: '#FBBF24' }}>Assigned Area</label>
                    <input name="assigned_area" value={formData.assigned_area} onChange={handleChange} className="w-full px-3 py-2 rounded-lg text-sm text-white placeholder-gray-600 bg-transparent focus:outline-none" style={{ border: '1px solid rgba(245,158,11,0.15)' }} placeholder="Rampur" />
                  </div>
                </div>
              )}

              <button type="submit" className="w-full py-3 rounded-xl font-bold text-sm text-white transition-all hover:shadow-lg hover:shadow-blue-500/20 active:scale-[0.98] flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #3B82F6, #2563EB)' }}>
                Continue <Icons.ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* STEP 2: Security */}
          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-2" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <Icons.CircleUser className="w-5 h-5 text-blue-400" />
                <div>
                  <div className="text-sm font-bold text-white">{formData.first_name} {formData.last_name}</div>
                  <div className="text-xs" style={{ color: '#6b7280' }}>{formData.email} • {ROLE_OPTIONS.find(r => r.value === formData.role)?.label}</div>
                </div>
                <button type="button" onClick={() => setStep(1)} className="ml-auto text-xs text-blue-400 hover:text-blue-300 font-medium">Edit</button>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#9ca3af' }}>Password *</label>
                <div className="relative">
                  <Icons.ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#6b7280' }} />
                  <input name="password" type={showPassword ? 'text' : 'password'} required value={formData.password} onChange={handleChange} className={`${inputClass} pr-12`} style={inputStyle} placeholder="Min. 8 characters" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-white/10">
                    <Icons.Eye className="w-4 h-4" style={{ color: '#6b7280' }} />
                  </button>
                </div>
                {formData.password && (
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex-1 flex gap-1">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className="flex-1 h-1.5 rounded-full transition-all" style={{ background: i <= passwordStrength.level ? passwordStrength.color : 'rgba(255,255,255,0.08)' }} />
                      ))}
                    </div>
                    <span className="text-xs font-semibold" style={{ color: passwordStrength.color }}>{passwordStrength.label}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#9ca3af' }}>Confirm Password *</label>
                <div className="relative">
                  <Icons.ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#6b7280' }} />
                  <input name="confirmPassword" type="password" required value={formData.confirmPassword} onChange={handleChange} className={inputClass} style={inputStyle} placeholder="Re-enter password" />
                  {formData.confirmPassword && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {formData.password === formData.confirmPassword
                        ? <Icons.CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        : <Icons.AlertCircle className="w-4 h-4 text-red-400" />}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(1)} className="px-6 py-3 rounded-xl font-bold text-sm transition-all hover:bg-white/10 active:scale-[0.98]"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#9ca3af' }}>
                  <Icons.ArrowLeft className="w-4 h-4" />
                </button>
                <button type="submit" disabled={isLoading || success} className="flex-1 py-3 rounded-xl font-bold text-sm text-white transition-all hover:shadow-lg hover:shadow-emerald-500/20 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}>
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                      Creating account...
                    </span>
                  ) : (<><Icons.CheckCircle2 className="w-4 h-4" />Create Account</>)}
                </button>
              </div>
            </form>
          )}

          {/* Login Link */}
          <p className="text-center text-sm mt-6" style={{ color: '#6b7280' }}>
            Already have an account?{' '}
            <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">Sign in</Link>
          </p>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: '#4b5563' }}>
          By creating an account you agree to our Terms of Service
        </p>
      </div>
    </div>
  );
};

export default Register;
