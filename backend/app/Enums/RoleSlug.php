<?php

namespace App\Enums;

enum RoleSlug: string
{
    case Admin = 'admin';
    case ProjectManager = 'project_manager';
    case Employee = 'employee';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Admin',
            self::ProjectManager => 'Project Manager',
            self::Employee => 'Employee',
        };
    }
}
