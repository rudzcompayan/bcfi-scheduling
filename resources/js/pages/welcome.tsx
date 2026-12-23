import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard, login, register } from '@/routes';

export default function Welcome() {
    const { auth, name } = usePage<{
        auth: { user: unknown };
        name: string;
    }>().props;

    return (
        <>
            <Head title="Welcome" />
            <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#F7F8F5] text-[#1b1b18] dark:bg-[#0a0a0a] dark:text-[#EDEDEC]">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                >
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(34,87,62,0.14),_transparent_45%),radial-gradient(ellipse_at_bottom_right,_rgba(201,164,76,0.16),_transparent_40%)] dark:bg-[radial-gradient(ellipse_at_top_left,_rgba(34,87,62,0.28),_transparent_45%),radial-gradient(ellipse_at_bottom_right,_rgba(201,164,76,0.12),_transparent_40%)]" />
                    <div className="absolute inset-0 [background-image:linear-gradient(to_right,rgba(27,27,24,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(27,27,24,0.05)_1px,transparent_1px)] [background-size:40px_40px] opacity-[0.35] dark:[background-image:linear-gradient(to_right,rgba(237,237,236,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(237,237,236,0.08)_1px,transparent_1px)] dark:opacity-[0.18]" />
                    <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#22573e]/10 blur-3xl dark:bg-[#22573e]/20" />
                    <div className="absolute top-1/3 -right-20 h-80 w-80 rounded-full bg-[#c9a44c]/15 blur-3xl dark:bg-[#c9a44c]/10" />
                </div>
                <header className="relative flex w-full items-center gap-4 border-b border-[#19140015] bg-white/50 px-6 py-4 backdrop-blur-sm dark:border-[#3E3E3A] dark:bg-[#0a0a0a]/40">
                    <div className="flex items-center gap-3">
                        <img
                            src="/images/logo.jpeg"
                            alt={name || 'BCFI SmartSched'}
                            className="h-10 w-auto rounded bg-white object-contain p-0.5"
                        />
                        <span className="text-sm font-semibold tracking-tight">
                            {name || 'BCFI SmartSched'}
                        </span>
                    </div>
                </header>

                <main className="relative flex flex-1 flex-col">
                    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-8 px-6 py-10 lg:flex-row lg:gap-12 lg:py-16">
                        <div className="w-full max-w-xl">
                            <p className="mb-3 text-sm font-medium tracking-[0.2em] text-[#706f6c] uppercase dark:text-[#A1A09A]">
                                Welcome to
                            </p>
                            <h1 className="mb-4 text-4xl font-semibold tracking-tight lg:text-5xl">
                                {name || 'BCFI SmartSched'}
                            </h1>
                            <p className="mb-8 max-w-lg text-base leading-7 text-[#4b4a47] dark:text-[#A1A09A]">
                                Manage instructors, rooms, courses, and lesson
                                bookings in one place. Sign in to view the
                                schedule and keep classes running smoothly.
                            </p>
                            <div className="flex flex-wrap gap-3">
                                {auth.user ? (
                                    <Link
                                        href={dashboard()}
                                        className="inline-block rounded-sm border border-black bg-[#1b1b18] px-6 py-2 text-sm font-medium text-white hover:bg-black dark:border-[#eeeeec] dark:bg-[#eeeeec] dark:text-[#1C1C1A] dark:hover:bg-white"
                                    >
                                        Go to dashboard
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href={login()}
                                            className="inline-block rounded-sm border border-black bg-[#1b1b18] px-6 py-2 text-sm font-medium text-white hover:bg-black dark:border-[#eeeeec] dark:bg-[#eeeeec] dark:text-[#1C1C1A] dark:hover:bg-white"
                                        >
                                            Log in
                                        </Link>
                                        <Link
                                            href={register()}
                                            className="inline-block rounded-sm border border-[#19140035] px-6 py-2 text-sm font-medium hover:border-[#1915014a] dark:border-[#3E3E3A] dark:hover:border-[#62605b]"
                                        >
                                            Create account
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="w-full max-w-3xl">
                            <img
                                src="/images/blancia-college-welcome-banner.png"
                                alt="Blancia College welcome banner"
                                className="w-full rounded-xl border border-[#19140015] object-cover shadow-sm dark:border-[#3E3E3A]"
                            />
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
