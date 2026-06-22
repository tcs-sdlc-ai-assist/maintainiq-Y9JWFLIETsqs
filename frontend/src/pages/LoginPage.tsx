import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/common/Button';
import { Alert } from '@/components/common/Alert';

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(username, password);
      navigate('/');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Login failed. Please check your credentials and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary-50 px-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="rounded-xl bg-white shadow-card p-8">
          {/* Logo / Title */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary-600 shadow-card">
              <svg
                className="h-8 w-8 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11.42 15.17l-5.384 5.384a2.025 2.025 0 01-2.862-2.862l5.384-5.384m2.862 2.862a2.025 2.025 0 002.862-2.862L18.18 8.41a2.025 2.025 0 00-2.862 0l-1.42 1.42m-3.475 3.475l3.475-3.475"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-secondary-900 tracking-tight">
              MaintainIQ
            </h1>
            <p className="mt-1 text-sm text-secondary-500">
              Facilities Maintenance Management
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-6">
              <Alert
                variant="error"
                message={error}
                onDismiss={() => setError('')}
              />
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} noValidate>
            <FormField
              label="Username"
              name="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
              disabled={loading}
            />

            <FormField
              label="Password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              disabled={loading}
            />

            <div className="mt-6">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                disabled={!username.trim() || !password.trim()}
              >
                {loading ? 'Signing in…' : 'Sign In'}
              </Button>
            </div>
          </form>

          {/* Demo Credentials Hint */}
          <div className="mt-6 rounded-md bg-primary-50 border border-primary-200 p-3">
            <div className="flex items-start gap-2">
              <svg
                className="h-5 w-5 flex-shrink-0 text-primary-500 mt-0.5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
                />
              </svg>
              <p className="text-sm text-primary-800">
                <span className="font-medium">Demo:</span>{' '}
                <code className="rounded bg-primary-100 px-1.5 py-0.5 text-xs font-mono">
                  admin
                </code>{' '}
                /{' '}
                <code className="rounded bg-primary-100 px-1.5 py-0.5 text-xs font-mono">
                  admin123
                </code>
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-secondary-400">
          &copy; {new Date().getFullYear()} MaintainIQ. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
