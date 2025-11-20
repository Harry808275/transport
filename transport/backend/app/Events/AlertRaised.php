<?php

namespace App\Events;

use App\Models\Alert;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class AlertRaised implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Alert $alert)
    {
        $this->alert->load('bus', 'driver');
    }

    public function broadcastOn(): Channel
    {
        return new Channel('alerts');
    }

    public function broadcastAs(): string
    {
        return 'AlertRaised';
    }

    public function broadcastWith(): array
    {
        return [
            'id' => $this->alert->id,
            'type' => $this->alert->type,
            'severity' => $this->alert->severity,
            'message' => $this->alert->message,
            'bus' => [
                'id' => $this->alert->bus->id,
                'bus_number' => $this->alert->bus->bus_number,
            ],
            'driver' => $this->alert->driver?->only(['id', 'name']),
            'resolved_at' => $this->alert->resolved_at,
            'created_at' => $this->alert->created_at?->toIso8601String(),
            'payload' => $this->alert->payload,
        ];
    }
}

