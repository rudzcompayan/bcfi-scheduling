<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreRoomRequest;
use App\Http\Requests\UpdateRoomRequest;
use App\Models\Room;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class RoomController extends Controller
{
    public function index(): Response
    {
        $rooms = Room::query()
            ->withCount(['lessons as upcoming_lessons_count' => fn ($query) => $query->scheduled()->where('starts_at', '>=', now())])
            ->orderBy('name')
            ->get()
            ->map(fn (Room $room) => [
                'id' => $room->id,
                'name' => $room->name,
                'building' => $room->building,
                'capacity' => $room->capacity,
                'is_active' => $room->is_active,
                'upcoming_lessons_count' => $room->upcoming_lessons_count,
                'can' => [
                    'update' => Gate::allows('update', $room),
                    'delete' => Gate::allows('delete', $room),
                ],
            ])->all();

        return Inertia::render('rooms/index', [
            'rooms' => $rooms,
            'can' => [
                'create' => Gate::allows('create', Room::class),
            ],
        ]);
    }

    public function store(StoreRoomRequest $request): RedirectResponse
    {
        Room::create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Room created.']);

        return to_route('rooms.index');
    }

    public function update(UpdateRoomRequest $request, Room $room): RedirectResponse
    {
        $room->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Room updated.']);

        return to_route('rooms.index');
    }

    public function destroy(Room $room): RedirectResponse
    {
        Gate::authorize('delete', $room);

        $room->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Room deleted.']);

        return to_route('rooms.index');
    }
}
