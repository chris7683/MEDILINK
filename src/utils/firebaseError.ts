export function friendlyAuthError(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const map: Record<string, string> = {
      'auth/invalid-credential':     'Invalid email or password.',
      'auth/user-not-found':         'No account found with this email.',
      'auth/wrong-password':         'Incorrect password.',
      'auth/too-many-requests':      'Too many attempts. Try again later.',
      'auth/email-already-in-use':   'An account with this email already exists.',
      'auth/weak-password':          'Password must be at least 6 characters.',
      'auth/invalid-email':          'Please enter a valid email address.',
      'auth/network-request-failed': 'Network error. Check your connection.',
    };
    return map[(error as { code: string }).code] ?? 'Something went wrong. Please try again.';
  }
  return 'Something went wrong. Please try again.';
}
