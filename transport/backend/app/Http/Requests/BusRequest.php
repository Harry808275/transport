<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class BusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $busId = $this->route('bus')?->id;

        return [
            'bus_number' => ['required', 'string', 'max:255', 'unique:buses,bus_number,' . $busId],
            'plate_no' => ['required', 'string', 'max:255', 'unique:buses,plate_no,' . $busId],
            'capacity' => ['required', 'integer', 'min:1'],
            'driver_id' => ['nullable', 'exists:drivers,id'],
            'status' => ['sometimes', 'in:idle,en_route,maintenance'],
        ];
    }
}

