<?php

namespace App;

enum UserRole: string
{
    case Administrator = 'administrator';
    case Registrar = 'registrar';
    case Faculty = 'faculty';
    case DepartmentHead = 'department_head';

    public function label(): string
    {
        return match ($this) {
            self::Administrator => 'Administrator',
            self::Registrar => 'Registrar',
            self::Faculty => 'Faculty',
            self::DepartmentHead => 'Department Head',
        };
    }
}
