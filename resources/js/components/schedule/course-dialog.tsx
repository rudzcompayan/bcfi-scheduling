import { Form } from '@inertiajs/react';
import { useState } from 'react';
import CourseController from '@/actions/App/Http/Controllers/CourseController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { CourseData, NamedOption } from '@/types/schedule';

type CourseDialogProps = {
    course?: CourseData;
    instructors: NamedOption[];
    currentUserId: number;
    isInstructor: boolean;
};

const selectClassName =
    'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-60';

export default function CourseDialog({
    course,
    instructors,
    currentUserId,
    isInstructor,
}: CourseDialogProps) {
    const [open, setOpen] = useState(false);
    const [instructorId, setInstructorId] = useState<number>(
        course?.instructor.id ??
            (isInstructor ? currentUserId : (instructors[0]?.id ?? 0)),
    );

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm" variant={course ? 'outline' : 'default'}>
                    {course ? 'Edit' : 'New subject'}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {course ? 'Edit subject' : 'Create subject'}
                    </DialogTitle>
                    <DialogDescription>
                        Assign a subject code, title, and faculty member.
                    </DialogDescription>
                </DialogHeader>

                <Form
                    {...(course
                        ? CourseController.update.form(course.id)
                        : CourseController.store.form())}
                    onSuccess={() => setOpen(false)}
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor={`code-${course?.id ?? 'new'}`}>
                                    Code
                                </Label>
                                <Input
                                    id={`code-${course?.id ?? 'new'}`}
                                    name="code"
                                    defaultValue={course?.code ?? ''}
                                    placeholder="MATH-201"
                                    required
                                />
                                <InputError message={errors.code} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor={`title-${course?.id ?? 'new'}`}>
                                    Title
                                </Label>
                                <Input
                                    id={`title-${course?.id ?? 'new'}`}
                                    name="title"
                                    defaultValue={course?.title ?? ''}
                                    placeholder="Calculus II"
                                    required
                                />
                                <InputError message={errors.title} />
                            </div>

                            <div className="grid gap-2">
                                <Label
                                    htmlFor={`instructor-${course?.id ?? 'new'}`}
                                >
                                    Faculty
                                </Label>
                                <select
                                    id={`instructor-${course?.id ?? 'new'}`}
                                    name="instructor_id"
                                    className={selectClassName}
                                    value={instructorId}
                                    disabled={isInstructor}
                                    onChange={(event) =>
                                        setInstructorId(
                                            Number(event.target.value),
                                        )
                                    }
                                >
                                    {instructors.map((instructor) => (
                                        <option
                                            key={instructor.id}
                                            value={instructor.id}
                                        >
                                            {instructor.name}
                                        </option>
                                    ))}
                                </select>
                                {isInstructor && (
                                    <input
                                        type="hidden"
                                        name="instructor_id"
                                        value={instructorId}
                                    />
                                )}
                                <InputError message={errors.instructor_id} />
                            </div>

                            <div className="grid gap-2">
                                <Label
                                    htmlFor={`description-${course?.id ?? 'new'}`}
                                >
                                    Description (optional)
                                </Label>
                                <textarea
                                    id={`description-${course?.id ?? 'new'}`}
                                    name="description"
                                    rows={3}
                                    defaultValue={course?.description ?? ''}
                                    className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                />
                                <InputError message={errors.description} />
                            </div>

                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="hidden"
                                    name="is_active"
                                    value="0"
                                />
                                <input
                                    type="checkbox"
                                    name="is_active"
                                    value="1"
                                    defaultChecked={course?.is_active ?? true}
                                    className="size-4 rounded border-input"
                                />
                                Active
                            </label>

                            <div className="flex justify-end gap-2 pt-2">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => setOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    {processing
                                        ? 'Saving...'
                                        : course
                                          ? 'Save'
                                          : 'Create'}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
