<?php

namespace App;

enum UserRole: string
{
    case Administrator = 'administrator';
    case Registrar = 'registrar';
    case Dean = 'dean';
    case Faculty = 'faculty';

    public function label(): string
    {
        return match ($this) {
            self::Administrator => 'Administrator',
            self::Registrar => 'Registrar',
            self::Dean => 'Dean',
            self::Faculty => 'Faculty',
        };
    }

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
