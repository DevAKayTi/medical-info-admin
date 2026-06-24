import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/store/AuthContext';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/forms/FormComponents';

const schema = z.object({
  email:    z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const { login } = useAuth();
  const [showPass, setShowPass] = useState(false);
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setServerError('');
    try {
      await login(data.email, data.password);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  return (
    <>
      <h2 className="font-heading font-bold text-gray-900 text-xl mb-1">Sign in to your account</h2>
      <p className="text-gray-500 text-sm mb-7">Enter your credentials to access the admin panel.</p>

      {/* Demo credentials hint */}
      <div className="mb-5 p-3 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-700">
        <strong>Demo:</strong> admin@medisource.com / admin123
      </div>

      {serverError && (
        <div className="mb-5 p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-700 font-medium">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <FormField
          {...register('email')}
          label="Email Address"
          type="email"
          placeholder="admin@medisource.com"
          error={errors.email?.message}
          required
        />

        <div>
          <label className="form-label">Password <span className="text-red-500">*</span></label>
          <div className="relative">
            <input
              {...register('password')}
              type={showPass ? 'text' : 'password'}
              placeholder="••••••••"
              className={`form-input pr-10 ${errors.password ? 'error' : ''}`}
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <p className="form-error">{errors.password.message}</p>}
        </div>

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-blue-600" />
            <span className="text-gray-600">Remember me</span>
          </label>
          <button type="button" className="text-blue-600 hover:text-blue-800 font-medium">Forgot password?</button>
        </div>

        <Button type="submit" loading={isSubmitting} className="w-full justify-center py-2.5" icon={<LogIn size={16} />}>
          Sign In
        </Button>
      </form>
    </>
  );
}
