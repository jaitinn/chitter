'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button, type ButtonProps } from '@/components/ui/button';
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createClient } from '@/lib/supabase/client';

export const LoginButton = ({
  children,
  ...props
}: React.PropsWithChildren<ButtonProps>) => {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setStatusMessage('');
    setIsSubmitting(true);

    try {
      const supabase = createClient();

      if (mode === 'sign-up') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: {
              name: email.split('@')[0],
              avatar_url: '/default-avatar.svg'
            }
          }
        });

        if (error) {
          setErrorMessage(error.message);
        } else if (data.session) {
          setOpen(false);
          router.replace('/');
          router.refresh();
        } else {
          setStatusMessage('Check your email for a confirmation link to finish creating your account.');
        }

        return;
      }

      const { error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        setErrorMessage(error.message);
      } else {
        setOpen(false);
        router.replace('/');
        router.refresh();
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to authenticate right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button {...props}>{children}</Button>
      </DialogTrigger>
      <DialogPortal>
        <DialogOverlay className="fixed inset-0 z-50" />
        <DialogContent className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2">
          <DialogHeader>
            <DialogTitle>{mode === 'sign-in' ? 'Welcome back' : 'Create your account'}</DialogTitle>
            <DialogDescription>
              {mode === 'sign-in'
                ? 'Sign in with your email and password.'
                : 'Create an account with your email and password.'}
            </DialogDescription>
          </DialogHeader>

          <DialogBody>
            <form onSubmit={submit} className="gap-4 vertical">
              <div className="gap-2 vertical">
                <Label htmlFor="auth-email">Email</Label>
                <Input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                />
              </div>
              <div className="gap-2 vertical">
                <Label htmlFor="auth-password">Password</Label>
                <Input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
                  minLength={6}
                  required
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                />
              </div>

              {errorMessage && (
                <p role="alert" className="text-sm text-destructive">
                  {errorMessage}
                </p>
              )}
              {statusMessage && (
                <p role="status" className="text-sm text-muted-foreground">
                  {statusMessage}
                </p>
              )}

              <Button type="submit" color="default" fill disabled={isSubmitting}>
                {isSubmitting
                  ? 'Please wait...'
                  : mode === 'sign-in'
                    ? 'Sign in'
                    : 'Create account'}
              </Button>
            </form>

            <p className="mt-4 text-center text-sm text-muted-foreground">
              {mode === 'sign-in' ? 'New to Chitter?' : 'Already have an account?'}{' '}
              <button
                type="button"
                className="font-medium text-foreground underline"
                disabled={isSubmitting}
                onClick={() => {
                  setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in');
                  setErrorMessage('');
                  setStatusMessage('');
                }}
              >
                {mode === 'sign-in' ? 'Create an account' : 'Sign in'}
              </button>
            </p>
          </DialogBody>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
};
