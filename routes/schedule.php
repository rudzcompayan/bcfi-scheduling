<?php

use App\Http\Controllers\BookingController;
use App\Http\Controllers\CourseController;
use App\Http\Controllers\DepartmentController;
use App\Http\Controllers\LessonController;
use App\Http\Controllers\RoomController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('schedule', [LessonController::class, 'index'])->name('schedule.index');
    Route::get('schedule/create', [LessonController::class, 'create'])->name('schedule.create');
    Route::post('schedule', [LessonController::class, 'store'])->name('schedule.store');
    Route::get('schedule/{lesson}', [LessonController::class, 'show'])->name('schedule.show');
    Route::get('schedule/{lesson}/edit', [LessonController::class, 'edit'])->name('schedule.edit');
    Route::patch('schedule/{lesson}', [LessonController::class, 'update'])->name('schedule.update');
    Route::post('schedule/{lesson}/approve', [LessonController::class, 'approve'])->name('schedule.approve');
    Route::post('schedule/{lesson}/reject', [LessonController::class, 'reject'])->name('schedule.reject');
    Route::post('schedule/{lesson}/submit', [LessonController::class, 'submit'])->name('schedule.submit');
    Route::delete('schedule/{lesson}', [LessonController::class, 'destroy'])->name('schedule.destroy');
    Route::post('schedule/{lesson}/bookings', [BookingController::class, 'store'])->name('schedule.bookings.store');
    Route::delete('schedule/{lesson}/bookings', [BookingController::class, 'destroy'])->name('schedule.bookings.destroy');

    Route::get('bookings', [BookingController::class, 'index'])->name('bookings.index');
    Route::resource('courses', CourseController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('rooms', RoomController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('departments', DepartmentController::class)->only(['index', 'store', 'update', 'destroy']);

    Route::resource('users', UserController::class)->only(['index', 'store', 'update', 'destroy']);
});
