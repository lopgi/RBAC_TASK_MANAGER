<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('work_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('task_id')->constrained('tasks')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete(); // employee author
            $table->text('description');
            $table->decimal('hours_worked', 6, 2)->default(0);
            $table->string('attachment_path')->nullable();
            $table->string('attachment_name')->nullable();
            $table->dateTime('logged_at');
            $table->timestamps();

            $table->index(['task_id', 'logged_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('work_logs');
    }
};
