<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class RankAttractionsRequest extends FormRequest
{
    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return [
            'budget' => ['required', 'integer', 'between:0,100000'],
            'minutes' => ['required', 'integer', 'between:0,180'],
            'nature' => ['required', 'integer', 'between:0,5'],
            'culture' => ['required', 'integer', 'between:0,5'],
            'quiet' => ['required', 'integer', 'between:0,5'],
        ];
    }

    /** @return list<callable(Validator): void> */
    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($validator->errors()->isEmpty() && $this->integer('nature') + $this->integer('culture') + $this->integer('quiet') === 0) {
                $validator->errors()->add('nature', 'Beri bobot lebih dari nol pada sedikitnya satu preferensi.');
            }
        }];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'required' => 'Lengkapi semua parameter.',
            'integer' => 'Masukkan bilangan bulat.',
            'between' => 'Nilai harus berada dalam rentang :min hingga :max.',
        ];
    }
}
