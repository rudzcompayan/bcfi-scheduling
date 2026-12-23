import { Form, Head } from '@inertiajs/react';
import RoomController from '@/actions/App/Http/Controllers/RoomController';
import Heading from '@/components/heading';
import RoomDialog from '@/components/schedule/room-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { index as roomsIndex } from '@/routes/rooms';
import type { RoomData } from '@/types/schedule';

type PageProps = {
    rooms: RoomData[];
    can: { create: boolean };
};

export default function RoomsIndex({ rooms, can }: PageProps) {
    return (
        <>
            <Head title="Rooms" />

            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <Heading
                        title="Rooms"
                        description="Manage teaching spaces and their capacities."
                    />
                    {can.create && <RoomDialog />}
                </div>

                <Card>
                    <CardContent className="p-0">
                        {rooms.length === 0 ? (
                            <p className="p-8 text-center text-sm text-muted-foreground">
                                No rooms yet.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-3 font-medium">
                                                Room
                                            </th>
                                            <th className="px-4 py-3 font-medium">
                                                Building
                                            </th>
                                            <th className="px-4 py-3 font-medium">
                                                Capacity
                                            </th>
                                            <th className="px-4 py-3 font-medium">
                                                Upcoming lessons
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
                                        {rooms.map((room) => (
                                            <tr key={room.id}>
                                                <td className="px-4 py-3 font-medium">
                                                    {room.name}
                                                </td>
                                                <td className="px-4 py-3 text-muted-foreground">
                                                    {room.building ?? '—'}
                                                </td>
                                                <td className="px-4 py-3 tabular-nums">
                                                    {room.capacity}
                                                </td>
                                                <td className="px-4 py-3 tabular-nums">
                                                    {
                                                        room.upcoming_lessons_count
                                                    }
                                                </td>
                                                <td className="px-4 py-3">
                                                    <Badge
                                                        variant={
                                                            room.is_active
                                                                ? 'secondary'
                                                                : 'outline'
                                                        }
                                                    >
                                                        {room.is_active
                                                            ? 'Active'
                                                            : 'Inactive'}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {room.can.update && (
                                                            <RoomDialog
                                                                room={room}
                                                            />
                                                        )}
                                                        {room.can.delete && (
                                                            <Form
                                                                {...RoomController.destroy.form(
                                                                    room.id,
                                                                )}
                                                                onSubmit={(
                                                                    event,
                                                                ) => {
                                                                    if (
                                                                        !window.confirm(
                                                                            `Delete ${room.name}? Scheduled lessons will remain without a room.`,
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

RoomsIndex.layout = {
    breadcrumbs: [{ title: 'Rooms', href: roomsIndex() }],
};
