import { Head, Link, usePage } from '@inertiajs/react';
import Heading from '@/components/heading';
import LessonForm from '@/components/schedule/lesson-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    index as scheduleIndex,
    show as scheduleShow,
} from '@/routes/schedule';
import type { Auth } from '@/types';
import type {
    CourseOption,
    LessonData,
    NamedOption,
    RoomOption,
} from '@/types/schedule';

type PageProps = {
    lesson: LessonData;
    instructors: NamedOption[];
    rooms: RoomOption[];
    courses: CourseOption[];
    canApproveDirectly: boolean;
};

export default function EditLesson({
    lesson,
    instructors,
    rooms,
    courses,
    canApproveDirectly,
}: PageProps) {
    const { auth } = usePage<{ auth: Auth }>().props;

    return (
        <>
            <Head title={`Edit ${lesson.title}`} />

            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4">
                <Heading
                    title="Edit lesson"
                    description="Update the time, faculty, room, or capacity."
                />

                <Card>
                    <CardContent className="pt-6">
                        <LessonForm
                            lesson={lesson}
                            instructors={instructors}
                            rooms={rooms}
                            courses={courses}
                            isInstructor={auth.user.role === 'faculty'}
                            currentUserId={auth.user.id}
                            canApproveDirectly={canApproveDirectly}
                        />
                    </CardContent>
                </Card>

                <div className="flex gap-2">
                    <Button variant="ghost" asChild>
                        <Link href={scheduleShow(lesson.id)}>Cancel</Link>
                    </Button>
                    <Button variant="ghost" asChild>
                        <Link href={scheduleIndex()}>Back to schedule</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}

EditLesson.layout = {
    breadcrumbs: [
        { title: 'Schedule', href: scheduleIndex() },
        { title: 'Edit lesson', href: scheduleIndex() },
    ],
};
