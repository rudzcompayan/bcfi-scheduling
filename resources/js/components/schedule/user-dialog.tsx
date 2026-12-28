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

type DepartmentOption = {
    value: string;
    label: string;
};

type UserData = {
    id: number;
    name: string;
    email: string;
    role: string;
    department?: string | null;
};

type UserDialogProps = {
    user?: UserData;
    roles: RoleOption[];
    departments: DepartmentOption[];
};

const selectClassName =
    'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

export default function UserDialog({ user, roles, departments }: UserDialogProps) {
    const [open, setOpen] = useState(false);
    const [role, setRole] = useState(user?.role ?? roles[0]?.value ?? '');

    const isDeanRole = role === 'dean';
    const needsDepartment = role === 'dean' || role === 'faculty';
    const onlyFacultyOption = roles.length === 1 && roles[0]?.value === 'faculty';

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm" variant={user ? 'outline' : 'default'}>
                    {user ? 'Edit' : onlyFacultyOption ? 'New faculty' : 'New user'}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {user ? 'Edit user' : onlyFacultyOption ? 'Create faculty account' : 'Create user'}
                    </DialogTitle>
                    <DialogDescription>
                        {user
                            ? 'Update user details. Leave password blank to keep it unchanged.'
                            : onlyFacultyOption
                              ? 'Create a faculty account for your department.'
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
                                <Label htmlFor={`user-name-${user?.id ?? 'new'}`}>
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
                                <Label htmlFor={`user-email-${user?.id ?? 'new'}`}>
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

                            {!onlyFacultyOption && (
                                <div className="grid gap-2">
                                    <Label htmlFor={`user-role-${user?.id ?? 'new'}`}>
                                        Role
                                    </Label>
                                    <select
                                        id={`user-role-${user?.id ?? 'new'}`}
                                        name="role"
                                        className={selectClassName}
                                        value={role}
                                        onChange={(e) => setRole(e.target.value)}
                                        required
                                    >
                                        {roles.map((r) => (
                                            <option key={r.value} value={r.value}>
                                                {r.label}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.role} />
                                </div>
                            )}
                            {onlyFacultyOption && <input type="hidden" name="role" value="faculty" />}

                            {needsDepartment && !onlyFacultyOption && (
                                <div className="grid gap-2">
                                    <Label htmlFor={`user-department-${user?.id ?? 'new'}`}>
                                        Department
                                    </Label>
                                    <select
                                        id={`user-department-${user?.id ?? 'new'}`}
                                        name="department"
                                        className={selectClassName}
                                        defaultValue={user?.department ?? departments[0]?.value ?? ''}
                                        required
                                    >
                                        {departments.map((d) => (
                                            <option key={d.value} value={d.value}>
                                                {d.label}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.department} />
                                </div>
                            )}

                            <div className="grid gap-2">
                                <Label htmlFor={`user-password-${user?.id ?? 'new'}`}>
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
                                <Label htmlFor={`user-password-confirmation-${user?.id ?? 'new'}`}>
                                    Confirm password
                                </Label>
                                <Input
                                    id={`user-password-confirmation-${user?.id ?? 'new'}`}
                                    name="password_confirmation"
                                    type="password"
                                    autoComplete="new-password"
                                    required={!user}
                                />
                                <InputError message={errors.password_confirmation} />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Saving...' : user ? 'Save' : 'Create'}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
