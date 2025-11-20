<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RouteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $routeId = $this->route('route')?->id;

        return [
            'name' => ['required', 'string', 'max:255', 'unique:routes,name,' . $routeId],
            'bus_id' => ['nullable', 'exists:buses,id'],
        ];
    }
}

