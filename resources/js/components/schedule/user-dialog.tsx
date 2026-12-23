import { Form } from '@inertiajs/react';
import { useState } from 'react';
import UserController from '@/actions/App/Http/Controllers/UserController';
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

type RoleOption = {
    value: string;
    label: string;
};

type UserData = {
    id: number;
    name: string;
    email: string;
    role: string;
};

type UserDialogProps = {
    user?: UserData;
    roles: RoleOption[];
};

const selectClassName =
    'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

export default function UserDialog({ user, roles }: UserDialogProps) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm" variant={user ? 'outline' : 'default'}>
                    {user ? 'Edit' : 'New user'}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {user ? 'Edit user' : 'Create user'}
                    </DialogTitle>
                    <DialogDescription>
                        {user
                            ? 'Update user details and role. Leave password blank to keep it unchanged.'
                            : 'Create a new system user and assign a role.'}
                    </DialogDescription>
                </DialogHeader>

                <Form
                    {...(user
                        ? UserController.update.form(user.id)
                        : UserController.store.form())}
                    onSuccess={() => setOpen(false)}
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid gap-2">
                                <Label
                                    htmlFor={`user-name-${user?.id ?? 'new'}`}
                                >
                                    Name
                                </Label>
                                <Input
                                    id={`user-name-${user?.id ?? 'new'}`}
                                    name="name"
                                    defaultValue={user?.name ?? ''}
                                    required
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label
                                    htmlFor={`user-email-${user?.id ?? 'new'}`}
                                >
                                    Email
                                </Label>
                                <Input
                                    id={`user-email-${user?.id ?? 'new'}`}
                                    name="email"
                                    type="email"
                                    defaultValue={user?.email ?? ''}
                                    required
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <Label
                                    htmlFor={`user-role-${user?.id ?? 'new'}`}
                                >
                                    Role
                                </Label>
                                <select
                                    id={`user-role-${user?.id ?? 'new'}`}
                                    name="role"
                                    className={selectClassName}
                                    defaultValue={
                                        user?.role ?? roles[0]?.value ?? ''
                                    }
                                    required
                                >
                                    {roles.map((role) => (
                                        <option
                                            key={role.value}
                                            value={role.value}
                                        >
                                            {role.label}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.role} />
                            </div>

                            <div className="grid gap-2">
                                <Label
                                    htmlFor={`user-password-${user?.id ?? 'new'}`}
                                >
                                    Password{user ? ' (optional)' : ''}
                                </Label>
                                <Input
                                    id={`user-password-${user?.id ?? 'new'}`}
                                    name="password"
                                    type="password"
                                    autoComplete="new-password"
                                    required={!user}
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="grid gap-2">
                                <Label
                                    htmlFor={`user-password-confirmation-${user?.id ?? 'new'}`}
                                >
                                    Confirm password
                                </Label>
                                <Input
                                    id={`user-password-confirmation-${user?.id ?? 'new'}`}
                                    name="password_confirmation"
                                    type="password"
                                    autoComplete="new-password"
                                    required={!user}
                                />
                                <InputError
                                    message={errors.password_confirmation}
                                />
                            </div>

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
                                        : user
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
