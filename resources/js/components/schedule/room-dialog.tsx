import { Form } from '@inertiajs/react';
import { useState } from 'react';
import RoomController from '@/actions/App/Http/Controllers/RoomController';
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
import type { RoomData } from '@/types/schedule';

type RoomDialogProps = {
    room?: RoomData;
};

export default function RoomDialog({ room }: RoomDialogProps) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm" variant={room ? 'outline' : 'default'}>
                    {room ? 'Edit' : 'New room'}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {room ? 'Edit room' : 'Create room'}
                    </DialogTitle>
                    <DialogDescription>
                        Rooms can be assigned to lessons and have a seat
                        capacity.
                    </DialogDescription>
                </DialogHeader>

                <Form
                    {...(room
                        ? RoomController.update.form(room.id)
                        : RoomController.store.form())}
                    onSuccess={() => setOpen(false)}
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid gap-2">
                                <Label
                                    htmlFor={`room-name-${room?.id ?? 'new'}`}
                                >
                                    Name
                                </Label>
                                <Input
                                    id={`room-name-${room?.id ?? 'new'}`}
                                    name="name"
                                    defaultValue={room?.name ?? ''}
                                    placeholder="Room 101"
                                    required
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label
                                    htmlFor={`building-${room?.id ?? 'new'}`}
                                >
                                    Building (optional)
                                </Label>
                                <Input
                                    id={`building-${room?.id ?? 'new'}`}
                                    name="building"
                                    defaultValue={room?.building ?? ''}
                                    placeholder="Main Hall"
                                />
                                <InputError message={errors.building} />
                            </div>

                            <div className="grid gap-2">
                                <Label
                                    htmlFor={`capacity-${room?.id ?? 'new'}`}
                                >
                                    Capacity
                                </Label>
                                <Input
                                    id={`capacity-${room?.id ?? 'new'}`}
                                    name="capacity"
                                    type="number"
                                    min={1}
                                    max={500}
                                    defaultValue={room?.capacity ?? 20}
                                    required
                                />
                                <InputError message={errors.capacity} />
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
                                    defaultChecked={room?.is_active ?? true}
                                    className="size-4 rounded border-input"
                                />
                                Active (available for scheduling)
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
                                        : room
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
