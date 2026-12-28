import { Head, Link, usePage } from '@inertiajs/react';
import Heading from '@/components/heading';
import LessonForm from '@/components/schedule/lesson-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    index as scheduleIndex,
    create as scheduleCreate,
} from '@/routes/schedule';
import type { Auth } from '@/types';
import type { CourseOption, NamedOption, RoomOption } from '@/types/schedule';

type PageProps = {
    instructors: NamedOption[];
    rooms: RoomOption[];
    courses: CourseOption[];
    defaultStartsAt: string;
    canApproveDirectly: boolean;
};

export default function CreateLesson({
    instructors,
    rooms,
    courses,
    defaultStartsAt,
    canApproveDirectly,
}: PageProps) {
    const { auth } = usePage<{ auth: Auth }>().props;

    return (
        <>
            <Head title="New lesson" />

            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4">
                <Heading
                    title="Schedule a lesson"
                    description="Conflicts with other lessons for the same faculty member or room are checked automatically."
                />

                <Card>
                    <CardContent className="pt-6">
                        <LessonForm
                            instructors={instructors}
                            rooms={rooms}
                            courses={courses}
                            defaultStartsAt={defaultStartsAt}
                            isInstructor={auth.user.role === 'faculty'}
                            currentUserId={auth.user.id}
                            canApproveDirectly={canApproveDirectly}
                        />
                    </CardContent>
                </Card>

                <div>
                    <Button variant="ghost" asChild>
                        <Link href={scheduleIndex()}>Back to schedule</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}

CreateLesson.layout = {
    breadcrumbs: [
        { title: 'Schedule', href: scheduleIndex() },
        { title: 'New lesson', href: scheduleCreate() },
    ],
};
