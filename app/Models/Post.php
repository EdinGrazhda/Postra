<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Post extends Model
{
    protected $fillable = [
        'user_id',
        'brand_name',
        'prompt',
        'url',
        'platform',
        'size',
        'tone',
        'template',
        'colors',
        'poster_data',
        'image',
        'status',
    ];

    protected $casts = [
        'colors' => 'array',
        'poster_data' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
