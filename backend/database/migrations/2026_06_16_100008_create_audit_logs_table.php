<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Immutable audit trail. Fields map to the spec:
     * User | Action | Entity | Timestamp | Previous Value | New Value.
     * Also doubles as the per-entity history/timeline source (e.g. task timeline).
     */
    public function up(): void
    {
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete(); // actor
            $table->string('action')->index();        // e.g. login, created, updated, assigned, status_changed
            $table->string('entity_type')->nullable(); // e.g. Project, Task, WorkLog, User
            $table->unsignedBigInteger('entity_id')->nullable();
            $table->string('description')->nullable();
            $table->json('old_values')->nullable();    // Previous Value
            $table->json('new_values')->nullable();    // New Value
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamp('created_at')->nullable()->index();

            $table->index(['entity_type', 'entity_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
