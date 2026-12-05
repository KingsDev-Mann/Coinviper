import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function EmailVerification() {
  const [params] = useSearchParams();
  const { verifyEmail } = useAuth();
  const [verified, setVerified] = useState(null);

  useEffect(() => {
    setVerified(verifyEmail(params.get('token') || ''));
    // Verification is a one-time URL action.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="page-content auth-verification-page">
      <h1>{verified ? 'Email confirmed' : 'Verification link unavailable'}</h1>
      <p>{verified ? 'Your demo account is ready. You can now sign in.' : 'This link may be invalid or expired.'}</p>
      <Link className="btn primary" to="/">Return to CoinViper</Link>
    </main>
  );
}
