import { Form, Head, Link } from '@inertiajs/react';
import { CalendarDays, Clock, MapPin, UserRound } from 'lucide-react';
import BookingController from '@/actions/App/Http/Controllers/BookingController';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatLongDate, formatTimeRange } from '@/lib/schedule';
import { index as bookingsIndex } from '@/routes/bookings';
import {
    index as scheduleIndex,
    show as scheduleShow,
} from '@/routes/schedule';
import type { BookingListItem } from '@/types/schedule';

type PageProps = {
    bookings: BookingListItem[];
    filters: { status: 'upcoming' | 'past' | 'all' };
};

const tabs: Array<{ value: PageProps['filters']['status']; label: string }> = [
    { value: 'upcoming', label: 'Upcoming' },
    { value: 'past', label: 'Past' },
    { value: 'all', label: 'All' },
];

export default function BookingsIndex({ bookings, filters }: PageProps) {
    return (
        <>
            <Head title="My Bookings" />

            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <Heading
                    title="My bookings"
                    description="Lessons you have reserved."
                />

                <div className="flex flex-wrap gap-2">
                    {tabs.map((tab) => (
                        <Button
                            key={tab.value}
                            size="sm"
                            variant={
                                filters.status === tab.value
                                    ? 'default'
                                    : 'outline'
                            }
                            asChild
                        >
                            <Link
                                href={bookingsIndex({
                                    query: { status: tab.value },
                                })}
                            >
                                {tab.label}
                            </Link>
                        </Button>
                    ))}
                </div>

                {bookings.length === 0 ? (
                    <Card>
                        <CardContent className="py-12 text-center">
                            <CalendarDays className="mx-auto mb-3 size-8 text-muted-foreground" />
                            <p className="text-sm font-medium">
                                No bookings found
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Browse the schedule to reserve a seat in a
                                lesson.
                            </p>
                            <Button className="mt-4" size="sm" asChild>
                                <Link href={scheduleIndex()}>
                                    View schedule
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-3 md:grid-cols-2">
                        {bookings.map((booking) => {
                            const { lesson } = booking;

                            return (
                                <Card key={booking.id}>
                                    <CardContent className="space-y-3 pt-6">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="space-y-1">
                                                <Link
                                                    href={scheduleShow(
                                                        lesson.id,
                                                    )}
                                                    className="font-semibold hover:underline"
                                                >
                                                    {lesson.title}
                                                </Link>
                                                {lesson.course && (
                                                    <p className="text-xs text-muted-foreground">
                                                        {lesson.course.code} ·{' '}
                                                        {lesson.course.title}
                                                    </p>
                                                )}
                                            </div>
                                            <Badge
                                                variant={
                                                    booking.status ===
                                                    'confirmed'
                                                        ? 'secondary'
                                                        : 'destructive'
                                                }
                                                className="capitalize"
                                            >
                                                {booking.status}
                                            </Badge>
                                        </div>

                                        <div className="space-y-1.5 text-sm text-muted-foreground">
                                            <p className="flex items-center gap-2">
                                                <CalendarDays className="size-4" />
                                                {formatLongDate(
                                                    lesson.starts_at,
                                                )}
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <Clock className="size-4" />
                                                {formatTimeRange(
                                                    lesson.starts_at,
                                                    lesson.ends_at,
                                                )}
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <UserRound className="size-4" />
                                                {lesson.instructor.name}
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <MapPin className="size-4" />
                                                {lesson.room?.name ??
                                                    'No room assigned'}
                                            </p>
                                        </div>

                                        <div className="flex justify-end gap-2 border-t pt-3">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                asChild
                                            >
                                                <Link
                                                    href={scheduleShow(
                                                        lesson.id,
                                                    )}
                                                >
                                                    Details
                                                </Link>
                                            </Button>
                                            {booking.can_cancel && (
                                                <Form
                                                    {...BookingController.destroy.form(
                                                        lesson.id,
                                                    )}
                                                >
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        type="submit"
                                                    >
                                                        Cancel booking
                                                    </Button>
                                                </Form>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>
        </>
    );
}

BookingsIndex.layout = {
    breadcrumbs: [{ title: 'My Bookings', href: bookingsIndex() }],
};
