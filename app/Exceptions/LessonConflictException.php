<?php

namespace App\Exceptions;

use RuntimeException;

class LessonConflictException extends RuntimeException
{
    /**
     * @param  array<string, string>  $conflicts
     */
    public function __construct(public readonly array $conflicts)
    {
        parent::__construct('The lesson conflicts with an existing schedule.');
    }
}
