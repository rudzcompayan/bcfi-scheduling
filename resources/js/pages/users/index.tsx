import { Form, Head } from '@inertiajs/react';
import UserController from '@/actions/App/Http/Controllers/UserController';
import Heading from '@/components/heading';
import UserDialog from '@/components/schedule/user-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { index as usersIndex } from '@/routes/users';

type UserRow = {
    id: number;
    name: string;
    email: string;
    role: string;
    role_label: string;
    created_at: string | null;
    can: {
        update: boolean;
        delete: boolean;
    };
};

type RoleOption = {
    value: string;
    label: string;
};

type PageProps = {
    users: UserRow[];
    roles: RoleOption[];
    can: { create: boolean };
};

export default function UsersIndex({ users, roles, can }: PageProps) {
    return (
        <>
            <Head title="Users" />

            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <Heading
                        title="Users"
                        description="Manage system accounts and roles."
                    />
                    {can.create && <UserDialog roles={roles} />}
                </div>

                <Card>
                    <CardContent className="p-0">
                        {users.length === 0 ? (
                            <p className="p-8 text-center text-sm text-muted-foreground">
                                No users yet.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-3 font-medium">
                                                Name
                                            </th>
                                            <th className="px-4 py-3 font-medium">
                                                Email
                                            </th>
                                            <th className="px-4 py-3 font-medium">
                                                Role
                                            </th>
                                            <th className="px-4 py-3 font-medium">
                                                Created
                                            </th>
                                            <th className="px-4 py-3 text-right font-medium">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {users.map((user) => (
                                            <tr key={user.id}>
                                                <td className="px-4 py-3 font-medium">
                                                    {user.name}
                                                </td>
                                                <td className="px-4 py-3 text-muted-foreground">
                                                    {user.email}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <Badge variant="secondary">
                                                        {user.role_label}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3 text-muted-foreground">
                                                    {user.created_at ?? '—'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {user.can.update && (
                                                            <UserDialog
                                                                user={user}
                                                                roles={roles}
                                                            />
                                                        )}
                                                        {user.can.delete && (
                                                            <Form
                                                                {...UserController.destroy.form(
                                                                    user.id,
                                                                )}
                                                                onSubmit={(
                                                                    event,
                                                                ) => {
                                                                    if (
                                                                        !window.confirm(
                                                                            `Delete ${user.name}? This cannot be undone.`,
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

UsersIndex.layout = {
    breadcrumbs: [{ title: 'Users', href: usersIndex() }],
};
