export type LessonData = {
    id: number;
    title: string;
    description: string | null;
    status: 'scheduled' | 'cancelled' | 'completed';
    approval_status: 'draft' | 'pending' | 'approved' | 'rejected';
    approval_status_label: string;
    rejection_comment: string | null;
    submitted_by: number | null;
    reviewed_at: string | null;
    starts_at: string;
    ends_at: string;
    starts_at_input: string;
    ends_at_input: string;
    capacity: number;
    seats_taken: number;
    seats_available: number;
    is_booked: boolean;
    course: { id: number; code: string; title: string } | null;
    instructor: { id: number; name: string };
    room: {
        id: number;
        name: string;
        building: string | null;
        capacity: number;
    } | null;
    can: {
        book: boolean;
        update: boolean;
        delete: boolean;
        validate: boolean;
        submit: boolean;
    };
};

export type NamedOption = {
    id: number;
    name: string;
};

export type RoomOption = NamedOption & {
    capacity?: number;
};

export type CourseOption = {
    id: number;
    code: string;
    title: string;
    instructor_id: number;
};

export type CourseData = {
    id: number;
    code: string;
    title: string;
    description: string | null;
    is_active: boolean;
    lessons_count: number;
    instructor: { id: number; name: string };
    can: {
        update: boolean;
        delete: boolean;
    };
};

export type RoomData = {
    id: number;
    name: string;
    building: string | null;
    capacity: number;
    is_active: boolean;
    upcoming_lessons_count: number;
    can: {
        update: boolean;
        delete: boolean;
    };
};

export type BookingListItem = {
    id: number;
    status: 'confirmed' | 'cancelled';
    can_cancel: boolean;
    lesson: LessonData;
};
