<?php

namespace App\Http\Controllers\API\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StudentRequest;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\JsonResource;

class StudentController extends Controller
{
    public function index(): JsonResource
    {
        return JsonResource::collection(Student::with('parent', 'stop.route')->paginate(20));
    }

    public function store(StudentRequest $request): JsonResponse
    {
        $student = Student::create($request->validated());

        return response()->json($student->load('parent', 'stop.route'), 201);
    }

    public function show(Student $student): JsonResponse
    {
        return response()->json($student->load('parent', 'stop.route'));
    }

    public function update(StudentRequest $request, Student $student): JsonResponse
    {
        $student->update($request->validated());

        return response()->json($student->load('parent', 'stop.route'));
    }

    public function destroy(Student $student): JsonResponse
    {
        $student->delete();

        return response()->json([], 204);
    }
}

