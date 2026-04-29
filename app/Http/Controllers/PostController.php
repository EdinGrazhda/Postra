<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PostController extends Controller
{
    /**
     * List authenticated user's posts.
     * GET /posts
     */
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $posts = $user->posts()
            ->latest()
            ->get(['id', 'brand_name', 'platform', 'size', 'tone', 'template', 'colors', 'poster_data', 'prompt', 'url', 'status', 'created_at']);

        return Inertia::render('Admin/Posts/index', [
            'posts' => $posts,
        ]);
    }

    /**
     * Show the AI poster generator page.
     * GET /posts/create
     */
    public function create(): Response
    {
        return Inertia::render('Admin/Posts/create');
    }

    /**
     * Save a generated poster to the user's posts.
     * POST /posts
     */
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'brand_name' => 'nullable|string|max:255',
            'prompt' => 'nullable|string|max:1000',
            'url' => 'nullable|url|max:500',
            'platform' => 'required|in:instagram,facebook,linkedin,tiktok',
            'size' => 'required|in:post,story,banner',
            'tone' => 'required|in:premium,funny,minimal,luxury,viral',
            'template' => 'required|string|max:50',
            'colors' => 'required|array|min:1',
            'colors.*' => 'string|max:20',
            'poster_data' => 'required|array',
        ]);

        /** @var User $user */
        $user = $request->user();
        $user->posts()->create($data);

        return redirect()->route('posts.index')->with('success', 'Post saved successfully.');
    }

    /**
     * Delete the authenticated user's post.
     * DELETE /posts/{post}
     */
    public function destroy(Request $request, Post $post): RedirectResponse
    {
        abort_if((int) $post->user_id !== (int) $request->user()?->getKey(), 403);

        $post->delete(); // @phpstan-ignore-line — IDE false positive on Model::delete() signature

        return redirect()->route('posts.index')->with('success', 'Post deleted.');
    }
}
