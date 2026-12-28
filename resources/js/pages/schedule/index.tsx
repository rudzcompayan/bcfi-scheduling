import { Form, Head, Link } from '@inertiajs/react';
import { CalendarPlus, ChevronLeft, ChevronRight } from 'lucide-react';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    END_HOUR,
    HOUR_HEIGHT,
    START_HOUR,
    formatTime,
    formatTimeRange,
    formatWeekRange,
    layoutDayLessons,
    lessonPosition,
} from '@/lib/schedule';
import {
    index as scheduleIndex,
    create as scheduleCreate,
    show as scheduleShow,
} from '@/routes/schedule';
import type { NamedOption, RoomOption, LessonData } from '@/types/schedule';

type Day = {
    date: string;
    day_name: string;
    day_number: number;
    is_today: boolean;
};

type PageProps = {
    lessons: LessonData[];
    weekStart: string;
    days: Day[];
    filters: {
        instructor: number | null;
        room: number | null;
    };
    instructors: NamedOption[];
    rooms: RoomOption[];
    can: {
        create: boolean;
        filter_instructor: boolean;
    };
};

const hours = Array.from(
    { length: END_HOUR - START_HOUR },
    (_, index) => START_HOUR + index,
);
const calendarHeight = (END_HOUR - START_HOUR) * HOUR_HEIGHT;

function shiftDate(dateString: string, days: number): string {
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day + days);
    const localYear = date.getFullYear();
    const localMonth = String(date.getMonth() + 1).padStart(2, '0');
    const localDay = String(date.getDate()).padStart(2, '0');

    return `${localYear}-${localMonth}-${localDay}`;
}

export default function ScheduleIndex({
    lessons,
    weekStart,
    days,
    filters,
    instructors,
    rooms,
    can,
}: PageProps) {
    const weekUrl = (offsetDays: number) =>
        scheduleIndex.url({
            query: {
                week: shiftDate(weekStart, offsetDays),
                instructor: filters.instructor ?? undefined,
                room: filters.room ?? undefined,
            },
        });

    return (
        <>
            <Head title="Schedule" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <Heading
                        title="Schedule"
                        description={formatWeekRange(days)}
                    />

                    <div className="flex flex-wrap items-center gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={weekUrl(-7)} prefetch>
                                <ChevronLeft />
                                Previous
                            </Link>
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={weekUrl(0)} prefetch>
                                Today
                            </Link>
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={weekUrl(7)} prefetch>
                                Next
                                <ChevronRight />
                            </Link>
                        </Button>
                        {can.create && (
                            <Button size="sm" asChild>
                                <Link href={scheduleCreate()}>
                                    <CalendarPlus />
                                    New lesson
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>

                <Form
                    {...scheduleIndex.form()}
                    className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-3"
                >
                    <input type="hidden" name="week" value={weekStart} />

                    {can.filter_instructor && (
                        <div className="grid gap-1.5">
                            <Label htmlFor="filter-instructor">Faculty</Label>
                            <select
                                id="filter-instructor"
                                name="instructor"
                                defaultValue={filters.instructor ?? ''}
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                            >
                                <option value="">All faculty</option>
                                {instructors.map((instructor) => (
                                    <option
                                        key={instructor.id}
                                        value={instructor.id}
                                    >
                                        {instructor.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div className="grid gap-1.5">
                        <Label htmlFor="filter-room">Room</Label>
                        <select
                            id="filter-room"
                            name="room"
                            defaultValue={filters.room ?? ''}
                            className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        >
                            <option value="">All rooms</option>
                            {rooms.map((room) => (
                                <option key={room.id} value={room.id}>
                                    {room.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <Button type="submit" variant="secondary" size="sm">
                        Filter
                    </Button>
                    {((can.filter_instructor && filters.instructor !== null) ||
                        filters.room !== null) && (
                        <Button variant="ghost" size="sm" asChild>
                            <Link
                                href={scheduleIndex({
                                    query: { week: weekStart },
                                })}
                            >
                                Clear
                            </Link>
                        </Button>
                    )}
                </Form>

                {lessons.length === 0 && (
                    <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                        No lessons match the selected filters for this week.
                    </div>
                )}

                <div className="overflow-x-auto rounded-xl border bg-card">
                    <div className="min-w-[920px]">
                        <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b">
                            <div className="p-2 text-center text-xs text-muted-foreground">
                                {formatTime(new Date(2026, 0, 1, START_HOUR))}
                            </div>
                            {days.map((day) => (
                                <div
                                    key={day.date}
                                    className={`flex items-center justify-center gap-2 border-l px-2 py-2.5 text-sm ${
                                        day.is_today
                                            ? 'bg-primary/5 text-primary'
                                            : ''
                                    }`}
                                >
                                    <span className="text-xs text-muted-foreground uppercase">
                                        {day.day_name}
                                    </span>
                                    <span
                                        className={`font-semibold tabular-nums ${
                                            day.is_today
                                                ? 'rounded-full bg-primary px-2 py-0.5 text-primary-foreground'
                                                : ''
                                        }`}
                                    >
                                        {day.day_number}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div
                            className="relative grid grid-cols-[64px_repeat(7,minmax(0,1fr))]"
                            style={{ height: calendarHeight }}
                        >
                            <div className="relative">
                                {hours.map((hour, index) => (
                                    <div
                                        key={hour}
                                        className="absolute right-2 -translate-y-1/2 text-xs text-muted-foreground tabular-nums"
                                        style={{ top: index * HOUR_HEIGHT }}
                                    >
                                        {formatTime(new Date(2026, 0, 1, hour))}
                                    </div>
                                ))}
                            </div>

                            {days.map((day) => {
                                const dayLessons = lessons.filter((lesson) => {
                                    const start = new Date(lesson.starts_at);
                                    const localDate = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`;

                                    return localDate === day.date;
                                });
                                const positionedLessons =
                                    layoutDayLessons(dayLessons);

                                return (
                                    <div
                                        key={day.date}
                                        className={`relative border-l ${day.is_today ? 'bg-primary/[0.02]' : ''}`}
                                    >
                                        {hours.map((hour, index) => (
                                            <div
                                                key={hour}
                                                className="pointer-events-none absolute inset-x-0 border-t border-border/60"
                                                style={{
                                                    top: index * HOUR_HEIGHT,
                                                }}
                                            />
                                        ))}

                                        {positionedLessons.map(
                                            ({ lesson, column, columns }) => {
                                                const { top, height } =
                                                    lessonPosition(lesson);
                                                const width = 100 / columns;
                                                const left = column * width;

                                                return (
                                                    <div
                                                        key={lesson.id}
                                                        className="absolute p-0.5"
                                                        style={{
                                                            top,
                                                            height,
                                                            width: `${width}%`,
                                                            left: `${left}%`,
                                                        }}
                                                    >
                                                        <Link
                                                            href={scheduleShow(
                                                                lesson.id,
                                                            )}
                                                            prefetch
                                                            className={`flex h-full flex-col gap-0.5 overflow-hidden rounded-md border px-2 py-1 text-xs transition-colors hover:brightness-95 dark:hover:brightness-110 ${
                                                                lesson.is_booked
                                                                    ? 'border-primary/40 bg-primary/15 text-foreground'
                                                                    : 'border-border bg-secondary/70 text-secondary-foreground'
                                                            }`}
                                                        >
                                                            <span className="flex items-center justify-between gap-1">
                                                                <span className="truncate font-medium">
                                                                    {lesson.title}
                                                                </span>
                                                                {lesson.is_booked ? (
                                                                    <Badge className="h-4 px-1 text-[10px]">
                                                                        Booked
                                                                    </Badge>
                                                                ) : lesson.approval_status !== 'approved' ? (
                                                                    <Badge variant="secondary" className="h-4 px-1 text-[10px] capitalize">
                                                                        {lesson.approval_status}
                                                                    </Badge>
                                                                ) : null}
                                                            </span>
                                                            <span className="truncate opacity-80">
                                                                {formatTimeRange(
                                                                    lesson.starts_at,
                                                                    lesson.ends_at,
                                                                )}
                                                            </span>
                                                            {height >= 54 && (
                                                                <span className="truncate opacity-80">
                                                                    {
                                                                        lesson
                                                                            .instructor
                                                                            .name
                                                                    }
                                                                    {lesson.room
                                                                        ? ` · ${lesson.room.name}`
                                                                        : ''}
                                                                </span>
                                                            )}
                                                        </Link>
                                                    </div>
                                                );
                                            },
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

ScheduleIndex.layout = {
    breadcrumbs: [{ title: 'Schedule', href: scheduleIndex() }],
};
