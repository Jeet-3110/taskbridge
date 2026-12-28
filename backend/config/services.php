<?php

return [

    'groq' => [
        'key' => env('GROQ_API_KEY', env('grok')),
        'model' => env('GROQ_MODEL', 'llama-3.3-70b-versatile'),
    ],

];
