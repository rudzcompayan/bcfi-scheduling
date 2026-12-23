import type { LessonData } from '@/types/schedule';

export const START_HOUR = 7;
export const END_HOUR = 21;
export const HOUR_HEIGHT = 64;

export type PositionedLesson = {
    lesson: LessonData;
    column: number;
    columns: number;
};

export function formatTime(date: Date): string {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function formatTimeRange(startsAt: string, endsAt: string): string {
    return `${formatTime(new Date(startsAt))} – ${formatTime(new Date(endsAt))}`;
}

export function formatLongDate(iso: string): string {
    return new Date(iso).toLocaleDateString([], {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

export function formatDateLabel(dateString: string): string {
    const [year, month, day] = dateString.split('-').map(Number);

    return new Date(year, month - 1, day).toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

export function formatWeekRange(days: Array<{ date: string }>): string {
    if (days.length === 0) {
        return '';
    }

    const first = formatDateLabel(days[0].date);
    const last = formatDateLabel(days[days.length - 1].date);

    return first === last ? first : `${first} – ${last}`;
}

export function lessonPosition(lesson: LessonData): {
    top: number;
    height: number;
} {
    const start = new Date(lesson.starts_at);
    const end = new Date(lesson.ends_at);
    const minutesFromDayStart =
        (start.getHours() - START_HOUR) * 60 + start.getMinutes();
    const durationMinutes = Math.max(
        15,
        (end.getTime() - start.getTime()) / 60000,
    );

    return {
        top: Math.max(0, (minutesFromDayStart / 60) * HOUR_HEIGHT),
        height: Math.max(28, (durationMinutes / 60) * HOUR_HEIGHT),
    };
}

export function layoutDayLessons(lessons: LessonData[]): PositionedLesson[] {
    const sorted = [...lessons].sort(
        (a, b) =>
            new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime(),
    );

    const clusters: LessonData[][] = [];
    let current: LessonData[] = [];
    let clusterEnd = -Infinity;

    for (const lesson of sorted) {
        const start = new Date(lesson.starts_at).getTime();
        const end = new Date(lesson.ends_at).getTime();

        if (current.length > 0 && start >= clusterEnd) {
            clusters.push(current);
            current = [];
            clusterEnd = -Infinity;
        }

        current.push(lesson);
        clusterEnd = Math.max(clusterEnd, end);
    }

    if (current.length > 0) {
        clusters.push(current);
    }

    return clusters.flatMap((cluster) => {
        const columnEnds: number[] = [];
        const assignments = cluster.map((lesson) => {
            const start = new Date(lesson.starts_at).getTime();
            const end = new Date(lesson.ends_at).getTime();
            let column = columnEnds.findIndex(
                (columnEnd) => columnEnd <= start,
            );

            if (column === -1) {
                column = columnEnds.length;
                columnEnds.push(end);
            } else {
                columnEnds[column] = end;
            }

            return { lesson, column };
        });

        return assignments.map((assignment) => ({
            ...assignment,
            columns: columnEnds.length,
        }));
    });
}
