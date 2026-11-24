<?php

namespace App\OpenApi;

use ApiPlatform\OpenApi\Factory\OpenApiFactoryInterface;
use ApiPlatform\OpenApi\OpenApi;
use ApiPlatform\OpenApi\Model\Operation;
use ApiPlatform\OpenApi\Model\PathItem;
use ApiPlatform\OpenApi\Model\RequestBody;
use ArrayObject;

class OpenApiFactory implements OpenApiFactoryInterface
{
    public function __construct(
        private OpenApiFactoryInterface $decorated
    ) {
    }


    public function __invoke(array $context = []): OpenApi
    {
        $openApi = ($this->decorated)($context);


        $schema = [
            'type' => 'object',
            'required' => [
                'email',
                'password'
            ],
            'properties' => [
                'email' => [
                    'type' => 'string',
                    'example' => 'test@gmail.com'
                ],
                'password' => [
                    'type' => 'string',
                    'example' => '123456'
                ],
                'roles' => [
                    'type' => 'array',
                    'items' => [
                        'type' => 'string'
                    ],
                    'example' => [
                        'ROLE_CLIENT'
                    ]
                ]
            ]
        ];


        $requestBody = new RequestBody(
            'Register data',
            new ArrayObject([
                'application/json' => [
                    'schema' => $schema
                ]
            ])
        );


        $operation = new Operation(
            summary: 'Register new user',
            description: 'Create account',
            tags: ['Authentication'],
            requestBody: $requestBody
        );


        $openApi->getPaths()->addPath(
            '/api/register',
            new PathItem(
                post: $operation
            )
        );


        return $openApi;
    }
}