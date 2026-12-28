import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Building2,
    CalendarDays,
    DoorOpen,
    LayoutGrid,
    Ticket,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { index as bookingsIndex } from '@/routes/bookings';
import { index as coursesIndex } from '@/routes/courses';
import { index as departmentsIndex } from '@/routes/departments';
import { index as roomsIndex } from '@/routes/rooms';
import { index as scheduleIndex } from '@/routes/schedule';
import { index as usersIndex } from '@/routes/users';
import type { Auth, NavItem } from '@/types';

function mainNavItems(role: Auth['user']['role']): NavItem[] {
    return [
        {
            title: 'Dashboard',
            href: dashboard(),
            icon: LayoutGrid,
        },
        {
            title: 'Schedule',
            href: scheduleIndex(),
            icon: CalendarDays,
        },
        ...(role !== 'faculty'
            ? [
                  {
                      title: 'My Bookings',
                      href: bookingsIndex(),
                      icon: Ticket,
                  },
              ]
            : []),
        {
            title: 'Subjects',
            href: coursesIndex(),
            icon: BookOpen,
        },
        {
            title: 'Rooms',
            href: roomsIndex(),
            icon: DoorOpen,
        },
    ];
}

export function AppSidebar() {
    const { auth } = usePage<{ auth: Auth }>().props;
    const baseItems = mainNavItems(auth.user.role);
    const items =
        auth.user.role === 'administrator'
            ? [
                  ...baseItems,
                  {
                      title: 'Departments',
                      href: departmentsIndex(),
                      icon: Building2,
                  },
                  {
                      title: 'Users',
                      href: usersIndex(),
                      icon: Users,
                  },
              ]
            : auth.user.role === 'dean'
              ? [
                    ...baseItems,
                    {
                        title: 'Faculty Members',
                        href: usersIndex(),
                        icon: Users,
                    },
                ]
              : baseItems;

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={items} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
