import * as React from 'react';
import { SidebarInset } from '@/components/ui/sidebar';
import type { AppVariant } from '@/types';

type Props = React.ComponentProps<'main'> & {
    variant?: AppVariant;
};

function AppBackground() {
    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
        >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(34,87,62,0.10),_transparent_45%),radial-gradient(ellipse_at_bottom_right,_rgba(201,164,76,0.12),_transparent_40%)] dark:bg-[radial-gradient(ellipse_at_top_left,_rgba(34,87,62,0.22),_transparent_45%),radial-gradient(ellipse_at_bottom_right,_rgba(201,164,76,0.10),_transparent_40%)]" />
            <div className="absolute inset-0 [background-image:linear-gradient(to_right,rgba(27,27,24,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(27,27,24,0.05)_1px,transparent_1px)] [background-size:40px_40px] opacity-[0.28] dark:[background-image:linear-gradient(to_right,rgba(237,237,236,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(237,237,236,0.08)_1px,transparent_1px)] dark:opacity-[0.14]" />
            <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#22573e]/10 blur-3xl dark:bg-[#22573e]/20" />
            <div className="absolute top-1/3 -right-20 h-80 w-80 rounded-full bg-[#c9a44c]/15 blur-3xl dark:bg-[#c9a44c]/10" />
        </div>
    );
}

export function AppContent({ variant = 'sidebar', children, ...props }: Props) {
    if (variant === 'sidebar') {
        const { className, ...rest } = props;

        return (
            <SidebarInset
                className={`relative overflow-hidden bg-[#F7F8F5] dark:bg-background ${className ?? ''}`}
                {...rest}
            >
                <AppBackground />
                <div className="relative flex min-h-0 flex-1 flex-col">
                    {children}
                </div>
            </SidebarInset>
        );
    }

    const { className, ...rest } = props;

    return (
        <main
            className={`relative mx-auto flex h-full w-full max-w-7xl flex-1 flex-col gap-4 overflow-hidden rounded-xl bg-[#F7F8F5] dark:bg-background ${className ?? ''}`}
            {...rest}
        >
            <AppBackground />
            <div className="relative flex min-h-0 flex-1 flex-col gap-4">
                {children}
            </div>
        </main>
    );
}
