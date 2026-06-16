<?php

namespace App\Http\Controllers\Api;

use App\Enums\RoleSlug;
use App\Http\Controllers\Controller;
use App\Http\Requests\User\StoreUserRequest;
use App\Http\Requests\User\UpdateUserRequest;
use App\Http\Resources\RoleResource;
use App\Http\Resources\UserResource;
use App\Models\Role;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Admin-only user administration. The whole controller is guarded by the
 * `role:admin` middleware at the route layer.
 */
class UserController extends Controller
{
    public function __construct(private readonly AuditLogger $audit) {}

    /** Filters: role (slug), is_active, q (name/email). */
    public function index(Request $request): AnonymousResourceCollection
    {
        $users = User::query()
            ->with('role')
            ->when($request->filled('role'), fn ($q) => $q->whereHas('role', fn ($r) => $r->where('slug', $request->string('role'))))
            ->when($request->has('is_active'), fn ($q) => $q->where('is_active', $request->boolean('is_active')))
            ->when($request->filled('q'), fn ($q) => $q->where(fn ($w) => $w
                ->where('name', 'like', '%'.$request->string('q').'%')
                ->orWhere('email', 'like', '%'.$request->string('q').'%')))
            ->orderBy('name')
            ->paginate($request->integer('per_page', 15))
            ->withQueryString();

        return UserResource::collection($users);
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        $user = User::create([
            ...$request->safe()->except('password', 'password_confirmation'),
            'password' => $request->input('password'), // hashed by the model cast
            'is_active' => $request->boolean('is_active', true),
        ]);

        $this->audit->log('created', $user,
            newValues: $user->only(['name', 'email', 'role_id', 'is_active']),
            description: "Created user {$user->email}",
        );

        return (new UserResource($user->load('role')))->response()->setStatusCode(201);
    }

    public function show(User $user): UserResource
    {
        return new UserResource($user->load('role'));
    }

    public function update(UpdateUserRequest $request, User $user): UserResource
    {
        $before = $user->only(['name', 'email', 'role_id', 'is_active']);

        $user->update($request->safe()->except('password_confirmation'));

        $this->audit->log('updated', $user,
            oldValues: $before,
            newValues: $user->only(['name', 'email', 'role_id', 'is_active']),
            description: "Updated user {$user->email}",
        );

        return new UserResource($user->load('role'));
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        abort_if($user->id === $request->user()->id, 422, 'You cannot delete your own account.');

        $this->audit->log('deleted', $user, description: "Deleted user {$user->email}");
        $user->tokens()->delete();
        $user->delete(); // soft delete

        return response()->json(['message' => 'User deleted successfully.']);
    }

    /** Reference list of roles (for assignment dropdowns). */
    public function roles(): AnonymousResourceCollection
    {
        return RoleResource::collection(Role::orderBy('id')->get());
    }

    /**
     * Active employees available for task assignment. Accessible to Admins and
     * Project Managers (who need it to assign tasks) — unlike the full user
     * directory which is admin-only.
     */
    public function assignableEmployees(): AnonymousResourceCollection
    {
        return UserResource::collection(
            User::with('role')
                ->whereHas('role', fn ($q) => $q->where('slug', RoleSlug::Employee->value))
                ->where('is_active', true)
                ->orderBy('name')
                ->get()
        );
    }
}
