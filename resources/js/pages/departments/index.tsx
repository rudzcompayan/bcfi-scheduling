import { Form, Head } from '@inertiajs/react';
import DepartmentController from '@/actions/App/Http/Controllers/DepartmentController';
import Heading from '@/components/heading';
import DepartmentDialog from '@/components/schedule/department-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { index as departmentsIndex } from '@/routes/departments';

type DepartmentRow = {
    id: number;
    code: string;
    name: string;
    can: { update: boolean; delete: boolean };
};

type PageProps = {
    departments: DepartmentRow[];
    can: { create: boolean };
};

export default function DepartmentsIndex({ departments, can }: PageProps) {
    return (
        <>
            <Head title="Departments" />

            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <Heading
                        title="Departments"
                        description="Manage departments for deans and faculty members."
                    />
                    {can.create && <DepartmentDialog />}
                </div>

                <Card>
                    <CardContent className="p-0">
                        {departments.length === 0 ? (
                            <p className="p-8 text-center text-sm text-muted-foreground">
                                No departments yet.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-3 font-medium">Code</th>
                                            <th className="px-4 py-3 font-medium">Name</th>
                                            <th className="px-4 py-3 text-right font-medium">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {departments.map((department) => (
                                            <tr key={department.id}>
                                                <td className="px-4 py-3 font-medium">{department.code}</td>
                                                <td className="px-4 py-3 text-muted-foreground">{department.name}</td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {department.can.update && <DepartmentDialog department={department} />}
                                                        {department.can.delete && (
                                                            <Form
                                                                {...DepartmentController.destroy.form(department.id)}
                                                                onSubmit={(event) => {
                                                                    if (!window.confirm(`Delete ${department.code}?`)) {
                                                                        event.preventDefault();
                                                                    }
                                                                }}
                                                            >
                                                                <Button type="submit" size="sm" variant="ghost">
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

DepartmentsIndex.layout = {
    breadcrumbs: [{ title: 'Departments', href: departmentsIndex() }],
};
