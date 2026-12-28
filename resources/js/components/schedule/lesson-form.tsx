import { Form } from '@inertiajs/react';
import { useState } from 'react';
import LessonController from '@/actions/App/Http/Controllers/LessonController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type {
    CourseOption,
    LessonData,
    NamedOption,
    RoomOption,
} from '@/types/schedule';

type LessonFormProps = {
    instructors: NamedOption[];
    rooms: RoomOption[];
    courses: CourseOption[];
    lesson?: LessonData;
    defaultStartsAt?: string;
    isInstructor: boolean;
    currentUserId: number;
    canApproveDirectly: boolean;
};

const selectClassName =
    'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-60';

export default function LessonForm({
    instructors,
    rooms,
    courses,
    lesson,
    defaultStartsAt,
    isInstructor,
    currentUserId,
    canApproveDirectly,
}: LessonFormProps) {
    const [instructorId, setInstructorId] = useState<number>(
        lesson?.instructor.id ??
            (isInstructor ? currentUserId : (instructors[0]?.id ?? 0)),
    );
    const [roomId, setRoomId] = useState<string>(
        lesson?.room ? String(lesson.room.id) : '',
    );
    const [courseId, setCourseId] = useState<string>(
        lesson?.course ? String(lesson.course.id) : '',
    );
    const initialRoom = rooms.find((room) => String(room.id) === roomId);
    const [capacity, setCapacity] = useState<number>(
        lesson?.capacity ?? initialRoom?.capacity ?? 20,
    );
    const selectedRoom = rooms.find((room) => String(room.id) === roomId);
    const availableCourses = courses.filter(
        (course) => course.instructor_id === instructorId,
    );

    const formAction = lesson
        ? LessonController.update.form(lesson.id)
        : LessonController.store.form();

    return (
        <Form {...formAction} className="space-y-6">
            {({ errors, processing }) => (
                <>
                    <div className="grid gap-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                            id="title"
                            name="title"
                            defaultValue={lesson?.title ?? ''}
                            placeholder="e.g. Introduction to Algebra"
                            required
                        />
                        <InputError message={errors.title} />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="instructor_id">Faculty</Label>
                            <select
                                id="instructor_id"
                                name="instructor_id"
                                className={selectClassName}
                                value={instructorId}
                                disabled={isInstructor}
                                onChange={(event) => {
                                    setInstructorId(Number(event.target.value));
                                    setCourseId('');
                                }}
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
                            <Label htmlFor="course_id">Subject (optional)</Label>
                            <select
                                id="course_id"
                                name="course_id"
                                className={selectClassName}
                                value={courseId}
                                onChange={(event) =>
                                    setCourseId(event.target.value)
                                }
                            >
                                <option value="">No subject</option>
                                {availableCourses.map((course) => (
                                    <option key={course.id} value={course.id}>
                                        {course.code} – {course.title}
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.course_id} />
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="room_id">Room (optional)</Label>
                            <select
                                id="room_id"
                                name="room_id"
                                className={selectClassName}
                                value={roomId}
                                onChange={(event) => {
                                    const nextRoomId = event.target.value;
                                    const nextRoom = rooms.find(
                                        (room) =>
                                            String(room.id) === nextRoomId,
                                    );

                                    setRoomId(nextRoomId);

                                    if (nextRoom) {
                                        setCapacity((current) =>
                                            Math.min(
                                                current,
                                                nextRoom.capacity ?? current,
                                            ),
                                        );
                                    }
                                }}
                            >
                                <option value="">No room assigned</option>
                                {rooms.map((room) => (
                                    <option key={room.id} value={room.id}>
                                        {room.name}
                                        {room.capacity
                                            ? ` (capacity ${room.capacity})`
                                            : ''}
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.room_id} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="capacity">Seat capacity</Label>
                            <Input
                                id="capacity"
                                name="capacity"
                                type="number"
                                min={1}
                                max={selectedRoom?.capacity ?? 500}
                                value={capacity}
                                onChange={(event) =>
                                    setCapacity(Number(event.target.value))
                                }
                                required
                            />
                            {selectedRoom?.capacity && (
                                <p className="text-xs text-muted-foreground">
                                    Room holds up to {selectedRoom.capacity}{' '}
                                    people.
                                </p>
                            )}
                            <InputError message={errors.capacity} />
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="starts_at">Starts at</Label>
                            <Input
                                id="starts_at"
                                name="starts_at"
                                type="datetime-local"
                                defaultValue={
                                    lesson?.starts_at_input ??
                                    defaultStartsAt ??
                                    ''
                                }
                                required
                            />
                            <InputError message={errors.starts_at} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="ends_at">Ends at</Label>
                            <Input
                                id="ends_at"
                                name="ends_at"
                                type="datetime-local"
                                defaultValue={lesson?.ends_at_input ?? ''}
                                required
                            />
                            <InputError message={errors.ends_at} />
                        </div>
                    </div>

                    {lesson && (
                        <div className="grid gap-2">
                            <Label htmlFor="status">Lesson status</Label>
                            <select
                                id="status"
                                name="status"
                                className={selectClassName}
                                defaultValue={lesson.status}
                            >
                                <option value="scheduled">Scheduled</option>
                                <option value="cancelled">Cancelled</option>
                                <option value="completed">Completed</option>
                            </select>
                            <InputError message={errors.status} />
                        </div>
                    )}

                    <div className="grid gap-2">
                        <Label htmlFor="approval_status">
                            {canApproveDirectly ? 'Approval status' : 'Submission status'}
                        </Label>
                        <select
                            id="approval_status"
                            name="approval_status"
                            className={selectClassName}
                            defaultValue={lesson?.approval_status ?? (canApproveDirectly ? 'approved' : 'pending')}
                        >
                            <option value="draft">Draft</option>
                            <option value="pending">{canApproveDirectly ? 'Pending validation' : 'Submit for validation'}</option>
                            {canApproveDirectly && <option value="approved">Approved</option>}
                        </select>
                        <InputError message={errors.approval_status} />
                        {!canApproveDirectly && (
                            <p className="text-xs text-muted-foreground">
                                Submitted schedules must be validated by the Registrar/Admin before faculty can view them.
                            </p>
                        )}
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="description">
                            Description (optional)
                        </Label>
                        <textarea
                            id="description"
                            name="description"
                            rows={3}
                            defaultValue={lesson?.description ?? ''}
                            placeholder="Notes for attendees..."
                            className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        />
                        <InputError message={errors.description} />
                    </div>

                    <div className="flex items-center gap-3">
                        <Button type="submit" disabled={processing}>
                            {processing
                                ? 'Saving...'
                                : lesson
                                  ? 'Save changes'
                                  : 'Schedule lesson'}
                        </Button>
                    </div>
                </>
            )}
        </Form>
    );
}
