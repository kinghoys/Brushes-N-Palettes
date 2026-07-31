'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function TestPage() {
  const { user, signIn, signUp, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signIn(email, password);
      setError('');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An error occurred');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signUp(email, password);
      setError('');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An error occurred');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setError('');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An error occurred');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold mb-8 text-center">Firebase Auth Test</h2>
        
        {user ? (
          <div className="space-y-4">
            <p className="text-green-600 text-center">Logged in as: {user.email}</p>
            <Button
              variant="outline"
              fullWidth
              onClick={handleLogout}
            >
              Logout
            </Button>
          </div>
        ) : (
          <form className="space-y-4">
            <Input
              type="email"
              label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
            <Input
              type="password"
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
            {error && (
              <p className="text-red-500 text-sm">{error}</p>
            )}
            <div className="space-y-2">
              <Button
                fullWidth
                onClick={handleSignIn}
              >
                Sign In
              </Button>
              <Button
                variant="outline"
                fullWidth
                onClick={handleSignUp}
              >
                Sign Up
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
