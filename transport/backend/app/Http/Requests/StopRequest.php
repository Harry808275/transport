<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StopRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'route_id' => ['required', 'exists:routes,id'],
            'name' => ['required', 'string', 'max:255'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'order' => ['required', 'integer', 'min:0'],
        ];
    }
}

