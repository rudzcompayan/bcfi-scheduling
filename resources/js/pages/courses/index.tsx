import { Form, Head, usePage } from '@inertiajs/react';
import CourseController from '@/actions/App/Http/Controllers/CourseController';
import Heading from '@/components/heading';
import CourseDialog from '@/components/schedule/course-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { index as coursesIndex } from '@/routes/courses';
import type { Auth } from '@/types';
import type { CourseData, NamedOption } from '@/types/schedule';

type PageProps = {
    courses: CourseData[];
    instructors: NamedOption[];
    can: { create: boolean };
};

export default function CoursesIndex({ courses, instructors, can }: PageProps) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const isFaculty = auth.user.role === 'faculty';

    return (
        <>
            <Head title="Subjects" />

            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <Heading
                        title="Subjects"
                        description="Manage the subjects offered and their assigned faculty members."
                    />
                    {can.create && (
                        <CourseDialog
                            instructors={instructors}
                            currentUserId={auth.user.id}
                            isInstructor={isFaculty}
                        />
                    )}
                </div>

                <Card>
                    <CardContent className="p-0">
                        {courses.length === 0 ? (
                            <p className="p-8 text-center text-sm text-muted-foreground">
                                No subjects yet.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-3 font-medium">
                                                Code
                                            </th>
                                            <th className="px-4 py-3 font-medium">
                                                Title
                                            </th>
                                            <th className="px-4 py-3 font-medium">
                                                Instructor
                                            </th>
                                            <th className="px-4 py-3 font-medium">
                                                Lessons
                                            </th>
                                            <th className="px-4 py-3 font-medium">
                                                Status
                                            </th>
                                            <th className="px-4 py-3 text-right font-medium">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {courses.map((course) => (
                                            <tr key={course.id}>
                                                <td className="px-4 py-3 font-mono text-xs">
                                                    {course.code}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <p className="font-medium">
                                                        {course.title}
                                                    </p>
                                                    {course.description && (
                                                        <p className="text-xs text-muted-foreground">
                                                            {course.description}
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {course.instructor.name}
                                                </td>
                                                <td className="px-4 py-3 tabular-nums">
                                                    {course.lessons_count}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <Badge
                                                        variant={
                                                            course.is_active
                                                                ? 'secondary'
                                                                : 'outline'
                                                        }
                                                    >
                                                        {course.is_active
                                                            ? 'Active'
                                                            : 'Inactive'}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {course.can.update && (
                                                            <CourseDialog
                                                                course={course}
                                                                instructors={
                                                                    instructors
                                                                }
                                                                currentUserId={
                                                                    auth.user.id
                                                                }
                                                                isInstructor={
                                                                    isFaculty
                                                                }
                                                            />
                                                        )}
                                                        {course.can.delete && (
                                                            <Form
                                                                {...CourseController.destroy.form(
                                                                    course.id,
                                                                )}
                                                                onSubmit={(
                                                                    event,
                                                                ) => {
                                                                    if (
                                                                        !window.confirm(
                                                                            `Delete ${course.code}? Scheduled lessons will remain without a subject.`,
                                                                        )
                                                                    ) {
                                                                        event.preventDefault();
                                                                    }
                                                                }}
                                                            >
                                                                <Button
                                                                    type="submit"
                                                                    size="sm"
                                                                    variant="ghost"
                                                                >
                                                                    Delete
                                                                </Button>
                                                            </Form>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

CoursesIndex.layout = {
    breadcrumbs: [{ title: 'Subjects', href: coursesIndex() }],
};
