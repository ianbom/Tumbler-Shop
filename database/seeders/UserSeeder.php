<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            return;
        }

        foreach (['admin' => 'Admin Demo Tumbler', 'customer' => 'Pembeli Demo Tumbler'] as $role => $name) {
            User::withTrashed()->firstOrCreate(['email' => "{$role}@tumbler.example.test"], [
                'name' => $name,
                'password' => 'admin123',
                'role' => $role,
                'is_active' => true,
                'email_verified_at' => now(),
            ]);
        }
    }
}
