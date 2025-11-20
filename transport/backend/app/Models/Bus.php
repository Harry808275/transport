<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Bus extends Model
{
    use HasFactory;
    protected $fillable = [
        'bus_number',
        'plate_no',
        'capacity',
        'driver_id',
        'current_lat',
        'current_lng',
        'status',
    ];

    protected $casts = [
        'current_lat' => 'float',
        'current_lng' => 'float',
    ];

    public function driver(): BelongsTo
    {
        return $this->belongsTo(Driver::class);
    }

    public function route(): HasOne
    {
        return $this->hasOne(Route::class);
    }

    public function trips(): HasMany
    {
        return $this->hasMany(Trip::class);
    }

    public function locations(): HasMany
    {
        return $this->hasMany(Location::class);
    }
}

