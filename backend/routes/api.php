<?php

use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\WorkLogController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public authentication routes
|--------------------------------------------------------------------------
*/
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:6,1');
Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:6,1');

/*
|--------------------------------------------------------------------------
| Authenticated routes (Sanctum bearer token)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    // ---- Session / profile ------------------------------------------------
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // ---- Notifications (per-user feed) ------------------------------------
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    Route::post('/notifications/{notification}/read', [NotificationController::class, 'markAsRead']);

    // ---- Projects ---------------------------------------------------------
    Route::get('/projects', [ProjectController::class, 'index']);
    Route::post('/projects', [ProjectController::class, 'store']);
    Route::get('/projects/{project}', [ProjectController::class, 'show']);
    Route::match(['put', 'patch'], '/projects/{project}', [ProjectController::class, 'update']);
    Route::post('/projects/{project}/archive', [ProjectController::class, 'archive']);
    Route::delete('/projects/{project}', [ProjectController::class, 'destroy']);

    // ---- Tasks ------------------------------------------------------------
    Route::get('/tasks', [TaskController::class, 'index']);
    Route::post('/tasks', [TaskController::class, 'store']);
    Route::get('/tasks/{task}', [TaskController::class, 'show']);
    Route::match(['put', 'patch'], '/tasks/{task}', [TaskController::class, 'update']);
    Route::delete('/tasks/{task}', [TaskController::class, 'destroy']);
    Route::patch('/tasks/{task}/status', [TaskController::class, 'updateStatus']);
    Route::post('/tasks/{task}/assign', [TaskController::class, 'assign']);
    Route::get('/tasks/{task}/timeline', [TaskController::class, 'timeline']);

    // ---- Work logs (nested under task + standalone) -----------------------
    Route::get('/tasks/{task}/work-logs', [WorkLogController::class, 'forTask']);
    Route::post('/tasks/{task}/work-logs', [WorkLogController::class, 'store']);
    Route::get('/work-logs', [WorkLogController::class, 'index']);
    Route::get('/work-logs/{workLog}', [WorkLogController::class, 'show']);
    Route::post('/work-logs/{workLog}/replies', [WorkLogController::class, 'reply']);
    Route::get('/work-logs/{workLog}/attachment', [WorkLogController::class, 'attachment'])
        ->name('work-logs.attachment');

    // ---- Reports + assignment helpers (Admin + Project Manager) -----------
    Route::middleware('role:admin,project_manager')->group(function () {
        Route::get('/reports/projects/{project}', [ReportController::class, 'project']);
        Route::get('/reports/employees/{user}', [ReportController::class, 'employee']);
        // Employee picker for task assignment (PMs can't hit the admin /users route).
        Route::get('/assignable-employees', [UserController::class, 'assignableEmployees']);
    });

    // ---- Admin-only: user management, roles, audit trail ------------------
    Route::middleware('role:admin')->group(function () {
        Route::get('/roles', [UserController::class, 'roles']);
        Route::apiResource('users', UserController::class);
        Route::get('/audit-logs', [AuditLogController::class, 'index']);
    });
});
