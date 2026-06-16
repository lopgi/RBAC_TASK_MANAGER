<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Threaded replies on a work log. Stores the full conversation history
     * between project managers and employees (ordered by created_at).
     */
    public function up(): void
    {
        Schema::create('log_replies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('work_log_id')->constrained('work_logs')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete(); // author of the reply
            $table->text('message');
            $table->timestamps();

            $table->index(['work_log_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('log_replies');
    }
};
