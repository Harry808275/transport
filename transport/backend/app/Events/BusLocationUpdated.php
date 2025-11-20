<?php

namespace App\Events;

use App\Models\Bus;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class BusLocationUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public Bus $bus,
        public array $payload
    ) {
    }

    public function broadcastOn(): Channel
    {
        return new Channel('bus.' . $this->bus->id);
    }

    public function broadcastAs(): string
    {
        return 'BusLocationUpdated';
    }

    public function broadcastWith(): array
    {
        return $this->payload;
    }
}

