import { Form } from '@inertiajs/react';
import { useState } from 'react';
import DepartmentController from '@/actions/App/Http/Controllers/DepartmentController';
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

type DepartmentData = {
    id: number;
    code: string;
    name: string;
};

export default function DepartmentDialog({ department }: { department?: DepartmentData }) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm" variant={department ? 'outline' : 'default'}>
                    {department ? 'Edit' : 'New department'}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{department ? 'Edit department' : 'Create department'}</DialogTitle>
                    <DialogDescription>Manage department codes used for deans and faculty.</DialogDescription>
                </DialogHeader>

                <Form
                    {...(department ? DepartmentController.update.form(department.id) : DepartmentController.store.form())}
                    onSuccess={() => setOpen(false)}
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor={`department-code-${department?.id ?? 'new'}`}>Code</Label>
                                <Input
                                    id={`department-code-${department?.id ?? 'new'}`}
                                    name="code"
                                    defaultValue={department?.code ?? ''}
                                    placeholder="e.g. BSCS"
                                    required
                                />
                                <InputError message={errors.code} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor={`department-name-${department?.id ?? 'new'}`}>Name</Label>
                                <Input
                                    id={`department-name-${department?.id ?? 'new'}`}
                                    name="name"
                                    defaultValue={department?.name ?? ''}
                                    placeholder="e.g. Bachelor of Science in Computer Science"
                                    required
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Saving...' : department ? 'Save' : 'Create'}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
