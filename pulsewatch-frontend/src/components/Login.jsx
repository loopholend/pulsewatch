import React, { useState, useEffect, useRef } from 'react';
import { api } from '../api/axiosConfig';
import { Lock, Mail, Activity, AlertCircle, ArrowRight, CheckCircle2, KeyRound } from 'lucide-react';

// Inline GitHub mark — lucide-react installed version doesn't export Github
const GithubIcon = () => (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
    </svg>
);
import { useNavigate, useSearchParams } from 'react-router-dom';

const extractApiError = (err, fallback) => {
    if (!err?.response) {
        return 'Unable to reach the server right now. If using Render free tier, it may be waking up — please wait ~30s and retry.';
    }
    const data = err.response.data;
    if (data?.error) return data.error;
    if (data?.errors && typeof data.errors === 'object') {
        const details = Object.entries(data.errors).map(([k, v]) => `${k}: ${v}`).join(' • ');
        if (details) return details;
    }
    if (data?.message) return data.message;
    return fallback;
};

const Login = ({ onLoginSuccess }) => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const processedCodeRef = useRef(null);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [resetCode, setResetCode] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [githubLoading, setGithubLoading] = useState(false);
    // Modes: 'login' | 'register' | 'forgot' | 'reset'
    const [mode, setMode] = useState('login');

    // Handle GitHub OAuth callback — code or error param comes back in the URL
    useEffect(() => {
        const oauthError = searchParams.get('error');
        if (oauthError) {
            const desc = searchParams.get('error_description');
            setError(desc ? `GitHub OAuth failed (${oauthError}): ${desc}` : `GitHub OAuth failed: ${oauthError}`);
            return;
        }
        const code = searchParams.get('code');
        if (code && processedCodeRef.current !== code) {
            processedCodeRef.current = code;
            handleGitHubCallback(code);
        }
    }, [searchParams]);

    const handleGitHubCallback = async (code) => {
        setGithubLoading(true);
        setError('');
        try {
            const res = await api.post('/auth/github/callback', { code });
            const token = res.data.token || res.data.accessToken;
            if (token) {
                localStorage.setItem('userEmail', res.data.email || '');
                onLoginSuccess(token);
                navigate('/');
            } else {
                setError('GitHub login failed — no token received.');
            }
        } catch (err) {
            setError(extractApiError(err, 'GitHub OAuth failed. Verify your GitHub OAuth callback URL matches this site.'));
        } finally {
            setGithubLoading(false);
        }
    };

    const handleGitHubLogin = async () => {
        setGithubLoading(true);
        setError('');
        try {
            const res = await api.get('/auth/github/url');
            if (!res.data?.url) {
                setError('GitHub OAuth URL missing from server response.');
                setGithubLoading(false);
                return;
            }
            window.location.href = res.data.url;
        } catch (err) {
            setError(extractApiError(err, 'GitHub OAuth is not configured on the server.'));
            setGithubLoading(false);
        }
    };

    const switchMode = (nextMode) => {
        setMode(nextMode);
        setError('');
        setSuccess('');
        if (nextMode !== 'reset') {
            setResetCode('');
        }
        setPassword('');
        setConfirmPassword('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        const normalizedEmail = email.trim().toLowerCase();

        if (mode === 'reset') {
            if (password.length < 6) {
                setError('Password must be at least 6 characters long.');
                return;
            }
            if (password !== confirmPassword) {
                setError('Passwords do not match.');
                return;
            }
        }

        setLoading(true);
        try {
            if (mode === 'register') {
                await api.post('/auth/register', { email: normalizedEmail, password, role: 'USER' });
                setMode('login');
                setEmail(normalizedEmail);
                setSuccess('Account created! You can now sign in.');
                setPassword('');
            } else if (mode === 'forgot') {
                const res = await api.post('/auth/forgot-password', { email: normalizedEmail });
                setEmail(normalizedEmail);
                setMode('reset');
                setSuccess(res.data?.message || 'Verification code sent! Check your email inbox (or Spam).');
            } else if (mode === 'reset') {
                const res = await api.post('/auth/reset-password', {
                    email: normalizedEmail,
                    code: resetCode.trim(),
                    newPassword: password,
                });
                setMode('login');
                setEmail(normalizedEmail);
                setPassword('');
                setConfirmPassword('');
                setResetCode('');
                setSuccess(res.data?.message || 'Password updated successfully. You can now sign in.');
            } else {
                const res = await api.post('/auth/login', { email: normalizedEmail, password });
                const token = res.data.token || res.data.accessToken;
                if (token) {
                    localStorage.setItem('userEmail', normalizedEmail);
                    onLoginSuccess(token);
                    navigate('/');
                } else {
                    setError('Invalid token received from server.');
                }
            }
        } catch (err) {
            const fallbacks = {
                register: 'Account registration failed. Check your email and password.',
                forgot: 'Unable to send verification email right now.',
                reset: 'Failed to reset password. Verify your 6-digit code and try again.',
                login: 'Authentication failed. Please check your credentials.',
            };
            setError(extractApiError(err, fallbacks[mode]));
        } finally {
            setLoading(false);
        }
    };

    const headingByMode = {
        login: 'Sign in to PulseWatch',
        register: 'Create your developer account',
        forgot: 'Reset your password',
        reset: 'Enter email verification code',
    };

    const subtitleByMode = {
        login: 'Access your monitoring dashboards and alert channels.',
        register: 'Get started with real-time API uptime & telemetry monitoring.',
        forgot: 'We will email a 6-digit code so you can set a new password.',
        reset: 'Check your inbox for the 6-digit code (valid for 10 minutes).',
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mx-auto">
                    <Activity className="w-4 h-4 animate-pulse" />
                    PulseWatch Observability
                </div>
                <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                    {headingByMode[mode]}
                </h2>
                <p className="text-sm text-slate-400">
                    {subtitleByMode[mode]}
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white/5 backdrop-blur-md py-8 px-6 shadow-xl rounded-2xl sm:px-10 border border-white/10">

                    {/* GitHub OAuth Button */}
                    {mode === 'login' && (
                        <>
                            <button
                                onClick={handleGitHubLogin}
                                disabled={githubLoading}
                                className="w-full flex justify-center items-center gap-2.5 py-2.5 px-4 border border-white/20 rounded-lg shadow-sm text-sm font-semibold text-white bg-slate-800 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 disabled:opacity-50 transition-all"
                            >
                                {githubLoading ? (
                                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                                    </svg>
                                ) : (
                                    <GithubIcon />
                                )}
                                {githubLoading ? 'Connecting to GitHub...' : 'Continue with GitHub'}
                            </button>

                            <div className="my-5 flex items-center gap-3">
                                <div className="flex-1 border-t border-white/10"></div>
                                <span className="text-xs text-slate-500 uppercase tracking-widest">or sign in with email</span>
                                <div className="flex-1 border-t border-white/10"></div>
                            </div>
                        </>
                    )}

                    <form className="space-y-5" onSubmit={handleSubmit}>
                        {/* Error banner */}
                        {error && (
                            <div className="p-3 text-xs rounded-lg flex items-start gap-2 border bg-red-500/10 text-red-400 border-red-500/20 break-words">
                                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                <span>{error}</span>
                            </div>
                        )}

                        {/* Success banner */}
                        {success && (
                            <div className="p-3 text-xs rounded-lg flex items-start gap-2 border bg-emerald-500/10 text-emerald-400 border-emerald-500/20 break-words">
                                <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                <span>{success}</span>
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                Email Address
                            </label>
                            <div className="relative rounded-lg shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="h-4 w-4 text-slate-500" />
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-2.5 text-sm bg-slate-950/40 border border-white/15 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                    placeholder="developer@company.com"
                                />
                            </div>
                        </div>

                        {mode === 'reset' && (
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                                        6-Digit Verification Code
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => switchMode('forgot')}
                                        className="text-xs text-blue-400 hover:text-blue-300"
                                    >
                                        Resend code
                                    </button>
                                </div>
                                <div className="relative rounded-lg shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <KeyRound className="h-4 w-4 text-slate-500" />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        inputMode="numeric"
                                        maxLength={6}
                                        value={resetCode}
                                        onChange={e => setResetCode(e.target.value)}
                                        className="block w-full pl-10 pr-3 py-2.5 text-sm font-mono tracking-widest bg-slate-950/40 border border-white/15 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                        placeholder="123456"
                                    />
                                </div>
                            </div>
                        )}

                        {mode !== 'forgot' && (
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                                        {mode === 'reset' ? 'New Password' : 'Password'}
                                    </label>
                                    {mode === 'login' && (
                                        <button
                                            type="button"
                                            onClick={() => switchMode('forgot')}
                                            className="text-xs text-blue-400 hover:text-blue-300 font-medium"
                                        >
                                            Forgot password?
                                        </button>
                                    )}
                                </div>
                                <div className="relative rounded-lg shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Lock className="h-4 w-4 text-slate-500" />
                                    </div>
                                    <input
                                        type="password"
                                        required
                                        minLength={mode === 'register' || mode === 'reset' ? 6 : undefined}
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        className="block w-full pl-10 pr-3 py-2.5 text-sm bg-slate-950/40 border border-white/15 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                        placeholder={mode === 'register' || mode === 'reset' ? 'At least 6 characters' : '••••••••'}
                                    />
                                </div>
                            </div>
                        )}

                        {mode === 'reset' && (
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                    Confirm New Password
                                </label>
                                <div className="relative rounded-lg shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Lock className="h-4 w-4 text-slate-500" />
                                    </div>
                                    <input
                                        type="password"
                                        required
                                        minLength={6}
                                        value={confirmPassword}
                                        onChange={e => setConfirmPassword(e.target.value)}
                                        className="block w-full pl-10 pr-3 py-2.5 text-sm bg-slate-950/40 border border-white/15 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                        placeholder="Repeat new password"
                                    />
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-lg shadow-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all"
                        >
                            {loading
                                ? 'Processing...'
                                : mode === 'register'
                                    ? 'Create Account'
                                    : mode === 'forgot'
                                        ? 'Send Verification Code'
                                        : mode === 'reset'
                                            ? 'Reset Password'
                                            : 'Sign In'}
                            {!loading && <ArrowRight className="w-4 h-4" />}
                        </button>
                    </form>

                    <div className="mt-6 text-center border-t border-white/10 pt-5 space-y-2">
                        {mode === 'login' ? (
                            <button
                                type="button"
                                onClick={() => switchMode('register')}
                                className="text-sm text-blue-400 hover:text-blue-300 font-medium transition-all"
                            >
                                Don't have an account? Register for free
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => switchMode('login')}
                                className="text-sm text-blue-400 hover:text-blue-300 font-medium transition-all"
                            >
                                {mode === 'register' ? 'Already have an account? Sign in' : 'Back to Sign in'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
