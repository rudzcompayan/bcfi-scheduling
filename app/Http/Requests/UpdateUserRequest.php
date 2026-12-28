<?php

namespace App\Http\Requests;

use App\Concerns\PasswordValidationRules;
use App\Models\User;
use App\UserRole;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UpdateUserRequest extends FormRequest
{
    use PasswordValidationRules;

    protected function prepareForValidation(): void
    {
        $actor = $this->user();
        $target = $this->route('user');

        if ($actor?->isDean() && $target instanceof User) {
            $this->merge([
                'role' => UserRole::Faculty->value,
                'department' => $actor->department,
            ]);
        }
    }

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $model = $this->route('user');

        return $model instanceof User && ($this->user()?->can('update', $model) ?? false);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $user = $this->route('user');

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:255',
                Rule::unique(User::class)->ignore($user instanceof User ? $user->id : null),
            ],
            'role' => ['required', Rule::enum(UserRole::class)],
            'department' => [
                Rule::requiredIf(fn () => in_array($this->input('role'), [UserRole::Dean->value, UserRole::Faculty->value], true)),
                'nullable',
                'string',
                Rule::exists('departments', 'code'),
            ],
            'password' => ['nullable', 'string', Password::default(), 'confirmed'],
        ];
    }
}
