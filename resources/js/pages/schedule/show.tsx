import { Form, Head, Link } from '@inertiajs/react';
import {
    CalendarDays,
    Clock,
    MapPin,
    Pencil,
    Trash2,
    UserRound,
    Users,
} from 'lucide-react';
import BookingController from '@/actions/App/Http/Controllers/BookingController';
import LessonController from '@/actions/App/Http/Controllers/LessonController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatLongDate, formatTimeRange } from '@/lib/schedule';
import {
    edit as scheduleEdit,
    index as scheduleIndex,
} from '@/routes/schedule';
import type { LessonData } from '@/types/schedule';

type Attendee = {
    id: number;
    name: string;
    email: string;
    booked_at: string | null;
};

type PageProps = {
    lesson: LessonData;
    myBooking: { id: number; status: string } | null;
    attendees: Attendee[] | null;
    can: {
        cancel_booking: boolean;
    };
};

export default function ShowLesson({
    lesson,
    myBooking,
    attendees,
    can,
}: PageProps) {
    const statusVariant =
        lesson.status === 'cancelled'
            ? 'destructive'
            : lesson.status === 'completed'
              ? 'secondary'
              : 'default';

    return (
        <>
            <Head title={lesson.title} />

            <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                        <Heading title={lesson.title} />
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge
                                variant={statusVariant}
                                className="capitalize"
                            >
                                {lesson.status}
                            </Badge>
                            <Badge
                                variant={
                                    lesson.approval_status === 'approved'
                                        ? 'default'
                                        : lesson.approval_status === 'rejected'
                                          ? 'destructive'
                                          : 'secondary'
                                }
                            >
                                {lesson.approval_status_label}
                            </Badge>
                            {lesson.course && (
                                <Badge variant="outline">
                                    {lesson.course.code} · {lesson.course.title}
                                </Badge>
                            )}
                            {lesson.is_booked && (
                                <Badge variant="secondary">
                                    You are booked
                                </Badge>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {lesson.can.update && (
                            <Button variant="outline" size="sm" asChild>
                                <Link href={scheduleEdit(lesson.id)}>
                                    <Pencil />
                                    Edit
                                </Link>
                            </Button>
                        )}
                        {lesson.can.delete && (
                            <Form
                                {...LessonController.destroy.form(lesson.id)}
                                onSubmit={(event) => {
                                    if (
                                        !window.confirm(
                                            'Delete this lesson? Bookings will be removed too.',
                                        )
                                    ) {
                                        event.preventDefault();
                                    }
                                }}
                            >
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    type="submit"
                                >
                                    <Trash2 />
                                    Delete
                                </Button>
                            </Form>
                        )}
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <Card className="md:col-span-2">
                        <CardHeader>
                            <CardTitle className="text-base">
                                Lesson details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            <div className="flex items-start gap-3">
                                <CalendarDays className="mt-0.5 size-4 text-muted-foreground" />
                                <div>
                                    <p className="font-medium">
                                        {formatLongDate(lesson.starts_at)}
                                    </p>
                                    <p className="text-muted-foreground">
                                        Date
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Clock className="mt-0.5 size-4 text-muted-foreground" />
                                <div>
                                    <p className="font-medium">
                                        {formatTimeRange(
                                            lesson.starts_at,
                                            lesson.ends_at,
                                        )}
                                    </p>
                                    <p className="text-muted-foreground">
                                        Time
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <UserRound className="mt-0.5 size-4 text-muted-foreground" />
                                <div>
                                    <p className="font-medium">
                                        {lesson.instructor.name}
                                    </p>
                                    <p className="text-muted-foreground">
                                        Faculty
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <MapPin className="mt-0.5 size-4 text-muted-foreground" />
                                <div>
                                    <p className="font-medium">
                                        {lesson.room
                                            ? `${lesson.room.name}${lesson.room.building ? ` · ${lesson.room.building}` : ''}`
                                            : 'No room assigned'}
                                    </p>
                                    <p className="text-muted-foreground">
                                        Room
                                    </p>
                                </div>
                            </div>
                            {lesson.description && (
                                <div className="border-t pt-4">
                                    <p className="mb-1 text-xs font-medium text-muted-foreground uppercase">
                                        Notes
                                    </p>
                                    <p className="whitespace-pre-wrap">
                                        {lesson.description}
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                Enrollment
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="flex items-center gap-2 text-muted-foreground">
                                        <Users className="size-4" />
                                        Seats
                                    </span>
                                    <span className="font-medium tabular-nums">
                                        {lesson.seats_taken} / {lesson.capacity}
                                    </span>
                                </div>
                                <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
                                    <div
                                        className="h-full rounded-full bg-primary transition-all"
                                        style={{
                                            width: `${Math.min(100, (lesson.seats_taken / Math.max(1, lesson.capacity)) * 100)}%`,
                                        }}
                                    />
                                </div>
                                <p className="mt-2 text-xs text-muted-foreground">
                                    {lesson.seats_available} seat
                                    {lesson.seats_available === 1
                                        ? ''
                                        : 's'}{' '}
                                    available
                                </p>
                            </div>

                            {lesson.can.book && !lesson.is_booked && (
                                <Form
                                    {...BookingController.store.form(lesson.id)}
                                >
                                    {({ errors, processing }) => (
                                        <div className="space-y-2">
                                            <Button
                                                type="submit"
                                                className="w-full"
                                                disabled={
                                                    processing ||
                                                    lesson.seats_available === 0
                                                }
                                            >
                                                {processing
                                                    ? 'Booking...'
                                                    : lesson.seats_available ===
                                                        0
                                                      ? 'Lesson full'
                                                      : 'Book a seat'}
                                            </Button>
                                            <InputError
                                                message={errors.booking}
                                            />
                                        </div>
                                    )}
                                </Form>
                            )}

                            {can.cancel_booking && (
                                <Form
                                    {...BookingController.destroy.form(
                                        lesson.id,
                                    )}
                                >
                                    {({ errors, processing }) => (
                                        <div className="space-y-2">
                                            <Button
                                                type="submit"
                                                variant="outline"
                                                className="w-full"
                                                disabled={processing}
                                            >
                                                {processing
                                                    ? 'Cancelling...'
                                                    : 'Cancel my booking'}
                                            </Button>
                                            <InputError
                                                message={errors.booking}
                                            />
                                        </div>
                                    )}
                                </Form>
                            )}

                            {myBooking?.status === 'cancelled' && (
                                <p className="text-xs text-muted-foreground">
                                    You previously cancelled your booking for
                                    this lesson.
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {(lesson.rejection_comment || lesson.can.validate || lesson.can.submit) && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Schedule validation</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {lesson.rejection_comment && (
                                <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm">
                                    <p className="mb-1 font-medium text-destructive">Decline comment</p>
                                    <p className="whitespace-pre-wrap">{lesson.rejection_comment}</p>
                                </div>
                            )}

                            {lesson.can.validate && (
                                <div className="flex flex-col gap-4">
                                    <Form action={`/schedule/${lesson.id}/approve`} method="post">
                                        {({ processing }) => (
                                            <Button type="submit" disabled={processing}>
                                                {processing ? 'Approving...' : 'Approve schedule'}
                                            </Button>
                                        )}
                                    </Form>

                                    <Form action={`/schedule/${lesson.id}/reject`} method="post" className="space-y-2">
                                        {({ processing, errors }) => (
                                            <>
                                                <label className="grid gap-1.5 text-sm">
                                                    <span className="font-medium">Decline with comment</span>
                                                    <textarea
                                                        name="rejection_comment"
                                                        required
                                                        rows={3}
                                                        placeholder="Explain what needs to be corrected..."
                                                        className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                                    />
                                                </label>
                                                <InputError message={errors.rejection_comment} />
                                                <Button type="submit" variant="destructive" disabled={processing}>
                                                    {processing ? 'Declining...' : 'Decline schedule'}
                                                </Button>
                                            </>
                                        )}
                                    </Form>
                                </div>
                            )}

                            {lesson.can.submit && (
                                <Form action={`/schedule/${lesson.id}/submit`} method="post">
                                    {({ processing }) => (
                                        <Button type="submit" disabled={processing}>
                                            {processing ? 'Submitting...' : 'Resubmit for validation'}
                                        </Button>
                                    )}
                                </Form>
                            )}
                        </CardContent>
                    </Card>
                )}

                {attendees !== null && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                Attendees ({attendees.length})
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {attendees.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    No one has booked this lesson yet.
                                </p>
                            ) : (
                                <div className="divide-y text-sm">
                                    {attendees.map((attendee) => (
                                        <div
                                            key={attendee.id}
                                            className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                                        >
                                            <div>
                                                <p className="font-medium">
                                                    {attendee.name}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {attendee.email}
                                                </p>
                                            </div>
                                            <span className="text-xs text-muted-foreground">
                                                Booked{' '}
                                                {attendee.booked_at
                                                    ? formatLongDate(
                                                          attendee.booked_at,
                                                      )
                                                    : ''}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                <div>
                    <Button variant="ghost" asChild>
                        <Link
                            href={scheduleIndex({
                                query: { week: lesson.starts_at.slice(0, 10) },
                            })}
                        >
                            Back to schedule
                        </Link>
                    </Button>
                </div>
            </div>
        </>
    );
}

ShowLesson.layout = {
    breadcrumbs: [{ title: 'Schedule', href: scheduleIndex() }],
};
