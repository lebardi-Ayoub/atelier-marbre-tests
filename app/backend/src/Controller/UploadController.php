<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

class UploadController extends AbstractController
{
    #[Route(
        '/api/uploads/stock/{filename}',
        name: 'api_upload_stock',
        methods: ['GET'],
        requirements: ['filename' => '[A-Za-z0-9._-]+']
    )]
    public function stockImage(string $filename): Response
    {
        $projectDir = $this->getParameter('kernel.project_dir');

        $file = $projectDir
            .DIRECTORY_SEPARATOR
            .'public'
            .DIRECTORY_SEPARATOR
            .'uploads'
            .DIRECTORY_SEPARATOR
            .'stock'
            .DIRECTORY_SEPARATOR
            .$filename;

        if (!is_file($file)) {
            return new Response(
                'Image not found',
                Response::HTTP_NOT_FOUND,
                [
                    'Access-Control-Allow-Origin' => '*',
                ]
            );
        }

        $mimeType = mime_content_type($file) ?: 'application/octet-stream';

        return new Response(
            file_get_contents($file),
            Response::HTTP_OK,
            [
                'Content-Type' => $mimeType,
                'Access-Control-Allow-Origin' => '*',
                'Cache-Control' => 'public, max-age=86400',
            ]
        );
    }
}