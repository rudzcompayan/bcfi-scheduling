import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    CalendarDays,
    DoorOpen,
    Ticket,
} from 'lucide-react';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatLongDate, formatTimeRange } from '@/lib/schedule';
import { dashboard } from '@/routes';
import { index as bookingsIndex } from '@/routes/bookings';
import { index as coursesIndex } from '@/routes/courses';
import { index as roomsIndex } from '@/routes/rooms';
import {
    index as scheduleIndex,
    show as scheduleShow,
} from '@/routes/schedule';
import type { LessonData } from '@/types/schedule';

type PageProps = {
    stats: {
        upcoming_lessons: number;
        active_courses: number;
        active_rooms: number;
        my_bookings: number;
    };
    upcomingLessons: LessonData[];
    canManageSchedule: boolean;
};

export default function Dashboard({
    stats,
    upcomingLessons,
    canManageSchedule,
}: PageProps) {
    const cards = [
        {
            title: 'Upcoming lessons',
            value: stats.upcoming_lessons,
            icon: CalendarDays,
            href: scheduleIndex(),
        },
        {
            title: 'My bookings',
            value: stats.my_bookings,
            icon: Ticket,
            href: bookingsIndex(),
        },
        {
            title: 'Active courses',
            value: stats.active_courses,
            icon: BookOpen,
            href: coursesIndex(),
        },
        {
            title: 'Available rooms',
            value: stats.active_rooms,
            icon: DoorOpen,
            href: roomsIndex(),
        },
    ];

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <Heading
                        title="Scheduling overview"
                        description="A quick look at upcoming lessons and available resources."
                    />
                    {canManageSchedule && (
                        <Button asChild>
                            <Link href={scheduleIndex()}>
                                <CalendarDays />
                                Open calendar
                            </Link>
                        </Button>
                    )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {cards.map((card) => (
                        <Link key={card.title} href={card.href} prefetch>
                            <Card className="gap-3 transition-colors hover:bg-accent/50">
                                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-0">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">
                                        {card.title}
                                    </CardTitle>
                                    <card.icon className="size-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <p className="text-3xl font-semibold tabular-nums">
                                        {card.value}
                                    </p>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-4">
                        <div className="space-y-1">
                            <CardTitle>Next lessons</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                Upcoming sessions across all instructors and
                                rooms.
                            </p>
                        </div>
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={scheduleIndex()}>
                                View schedule
                                <ArrowRight />
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {upcomingLessons.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                No upcoming lessons scheduled yet.
                            </p>
                        ) : (
                            <div className="divide-y">
                                {upcomingLessons.map((lesson) => (
                                    <Link
                                        key={lesson.id}
                                        href={scheduleShow(lesson.id)}
                                        className="flex flex-wrap items-center justify-between gap-3 py-3 transition-colors hover:text-primary"
                                    >
                                        <div className="min-w-0 space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-medium">
                                                    {lesson.title}
                                                </span>
                                                {lesson.is_booked && (
                                                    <Badge variant="secondary">
                                                        Booked
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                {formatLongDate(
                                                    lesson.starts_at,
                                                )}{' '}
                                                ·{' '}
                                                {formatTimeRange(
                                                    lesson.starts_at,
                                                    lesson.ends_at,
                                                )}{' '}
                                                · {lesson.instructor.name}
                                                {lesson.room
                                                    ? ` · ${lesson.room.name}`
                                                    : ''}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <span className="tabular-nums">
                                                {lesson.seats_taken}/
                                                {lesson.capacity} seats
                                            </span>
                                            <ArrowRight className="size-4" />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: dashboard() }],
};
