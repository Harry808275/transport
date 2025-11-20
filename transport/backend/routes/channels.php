<?php

use App\Broadcasting\BusChannel;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('bus.{busId}', BusChannel::class);
Broadcast::channel('alerts', fn () => true);

