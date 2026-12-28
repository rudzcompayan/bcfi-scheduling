import { Form, Head, Link } from '@inertiajs/react';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Log in">
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap"
                    rel="stylesheet"
                />
            </Head>

            <div className="login-page">
                <style>{`
                    .login-page {
                        --bg: #12161D;
                        --card: #1B212B;
                        --card-border: rgba(27, 36, 55, 0.22);
                        --accent: #2F8F5B;
                        --accent-dim: #5C8F70;
                        --text: #10151C;
                        --muted: #454E5C;
                        --error: #C4453A;
                        margin: 0;
                        min-height: 100vh;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        background:
                            linear-gradient(180deg, rgba(15,18,24,0.25), rgba(15,18,24,0.4)),
                            url('/images/blancia-college-welcome-banner.png') center/cover no-repeat fixed;
                        font-family: 'Inter', sans-serif;
                        color: var(--text);
                        padding: 24px;
                    }
                    .login-page * { box-sizing: border-box; }
                    .login-card, .login-card * { text-shadow: none; }
                    .login-card {
                        width: 100%;
                        max-width: 380px;
                        background: rgba(255, 255, 255, 0.8);
                        border-radius: 40px;
                        padding: 40px 36px 32px;
                        position: relative;
                        box-shadow: 0 20px 60px rgba(0,0,0,0.25);
                    }
                    .login-logo {
                        display: block;
                        width: 56px;
                        height: 56px;
                        margin: 0 auto 18px;
                        border-radius: 50%;
                        object-fit: cover;
                    }
                    .login-card h1 {
                        font-family: 'Fraunces', serif;
                        font-weight: 500;
                        font-size: 30px;
                        margin: 0 0 24px;
                        letter-spacing: -0.01em;
                        text-align: center;
                        color: var(--text);
                    }
                    .login-form { display: flex; flex-direction: column; gap: 22px; }
                    .login-field { position: relative; }
                    .login-field label {
                        display: block;
                        font-size: 11px;
                        letter-spacing: 0.1em;
                        text-transform: uppercase;
                        color: var(--muted);
                        margin-bottom: 10px;
                        font-weight: 500;
                    }
                    .login-field input[type="email"],
                    .login-field input[type="password"],
                    .login-field input[type="text"] {
                        width: 100%;
                        background: rgba(255, 255, 255, 0.55);
                        border: 1px solid rgba(16, 21, 28, 0.1);
                        border-radius: 14px;
                        color: var(--text);
                        font-family: 'Inter', sans-serif;
                        font-size: 15px;
                        padding: 14px 16px;
                        outline: none;
                        box-shadow: 0 1px 2px rgba(16, 21, 28, 0.04), inset 0 1px 0 rgba(255,255,255,0.6);
                        transition: border-color 0.25s ease, box-shadow 0.25s ease, background-color 0.25s ease, transform 0.2s ease;
                    }
                    .login-field input::placeholder { color: #9AA3B2; }
                    .login-field input:hover {
                        border-color: rgba(47, 143, 91, 0.28);
                        background: rgba(255, 255, 255, 0.78);
                    }
                    .login-field .underline { display: none; }
                    .login-field input:focus {
                        border-color: rgba(47, 143, 91, 0.55);
                        background: rgba(255, 255, 255, 0.92);
                        box-shadow: 0 0 0 4px rgba(47, 143, 91, 0.10), 0 8px 20px rgba(16, 21, 28, 0.06);
                    }
                    .login-row {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        font-size: 13px;
                        color: var(--muted);
                        margin-top: -6px;
                        gap: 12px;
                    }
                    .login-row a {
                        color: var(--muted);
                        text-decoration: none;
                        border-bottom: 1px solid transparent;
                        transition: color 0.2s ease, border-color 0.2s ease;
                    }
                    .login-row a:hover { color: var(--accent); border-color: var(--accent); }
                    .login-remember { display: flex; align-items: center; gap: 8px; }
                    .login-remember input[type="checkbox"] {
                        width: 14px;
                        height: 14px;
                        accent-color: var(--accent);
                    }
                    .login-submit {
                        margin-top: 8px;
                        padding: 14px;
                        background: linear-gradient(180deg, #359a63 0%, #2F8F5B 100%);
                        color: #FFFFFF;
                        border: none;
                        border-radius: 14px;
                        font-family: 'Inter', sans-serif;
                        font-weight: 600;
                        font-size: 14px;
                        letter-spacing: 0.02em;
                        cursor: pointer;
                        box-shadow: 0 10px 24px rgba(47, 143, 91, 0.22);
                        transition: background 0.2s ease, transform 0.15s ease, box-shadow 0.2s ease;
                        width: 100%;
                    }
                    .login-submit:hover {
                        background: linear-gradient(180deg, #2f8f5b 0%, #256F47 100%);
                        box-shadow: 0 12px 28px rgba(47, 143, 91, 0.28);
                    }
                    .login-submit:active { transform: scale(0.985); }
                    .login-submit:disabled { opacity: 0.7; cursor: not-allowed; }
                    .login-submit:focus-visible,
                    .login-field input:focus-visible,
                    .login-row a:focus-visible,
                    .login-foot a:focus-visible {
                        outline: 2px solid var(--accent);
                        outline-offset: 3px;
                    }
                    .login-foot {
                        margin-top: 28px;
                        text-align: center;
                        font-size: 13px;
                        color: var(--muted);
                    }
                    .login-foot a {
                        color: var(--accent);
                        text-decoration: none;
                    }
                    .login-foot a:hover { text-decoration: underline; }
                    .login-error {
                        margin-top: 8px;
                        font-size: 12px;
                        color: var(--error);
                    }
                    .login-status {
                        margin-bottom: 16px;
                        text-align: center;
                        font-size: 13px;
                        color: #256F47;
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .login-field .underline, .login-submit { transition: none; }
                    }
                `}</style>

                <div className="login-card">
                    <img src="/images/logo.jpeg" alt="Blancia College Foundation logo" className="login-logo" />
                    <h1>Welcome back</h1>

                    {status && <div className="login-status">{status}</div>}

                    <Form {...store.form()} resetOnSuccess={['password']} className="login-form">
                        {({ processing, errors }) => (
                            <>
                                <div className="login-field">
                                    <label htmlFor="email">Email</label>
                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        placeholder="you@example.com"
                                        required
                                        autoFocus
                                        autoComplete="email"
                                        tabIndex={1}
                                    />
                                    {errors.email && <p className="login-error">{errors.email}</p>}
                                </div>

                                <div className="login-field">
                                    <label htmlFor="password">Password</label>
                                    <input
                                        id="password"
                                        type="password"
                                        name="password"
                                        placeholder="••••••••"
                                        required
                                        autoComplete="current-password"
                                        tabIndex={2}
                                    />
                                    {errors.password && <p className="login-error">{errors.password}</p>}
                                </div>

                                <div className="login-row">
                                    <label className="login-remember">
                                        <input type="checkbox" name="remember" tabIndex={3} />
                                        Remember me
                                    </label>
                                    {canResetPassword && (
                                        <Link href={request()} tabIndex={5}>
                                            Forgot password?
                                        </Link>
                                    )}
                                </div>

                                <button type="submit" className="login-submit" tabIndex={4} disabled={processing} data-test="login-button">
                                    {processing ? 'Signing in...' : 'Sign in'}
                                </button>
                            </>
                        )}
                    </Form>

                    <p className="login-foot">
                        No account? <Link href={register()}>Create one</Link>
                    </p>
                </div>
            </div>
        </>
    );
}
