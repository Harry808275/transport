<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class DriverRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $driverId = $this->route('driver')?->id;

        return [
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:20', 'unique:drivers,phone,' . $driverId],
            'license_no' => ['required', 'string', 'max:255', 'unique:drivers,license_no,' . $driverId],
            'password' => [$driverId ? 'nullable' : 'required', 'string', 'min:6'],
        ];
    }
}

