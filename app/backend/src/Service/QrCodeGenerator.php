<?php

namespace App\Service;

use Endroid\QrCode\QrCode;
use Endroid\QrCode\Writer\PngWriter;

class QrCodeGenerator
{
    /**
     * Génère un QR Code PNG et le sauvegarde.
     *
     * @param string $data Données à encoder dans le QR Code
     * @param string $path Chemin complet du fichier PNG
     *
     * @return string Nom du fichier généré
     */
    public function generate(
        string $data,
        string $path
    ): string {

        // =====================================================
        // VALIDATION DATA
        // =====================================================

        if (trim($data) === '') {
            throw new \RuntimeException(
                'Les données du QR Code sont vides.'
            );
        }

        // =====================================================
        // VALIDATION PATH
        // =====================================================

        if (trim($path) === '') {
            throw new \RuntimeException(
                'Le chemin du QR Code est vide.'
            );
        }

        // =====================================================
        // DOSSIER
        // =====================================================

        $directory = dirname($path);

        if (!is_dir($directory)) {

            if (
                !mkdir(
                    $directory,
                    0777,
                    true
                )
                &&
                !is_dir($directory)
            ) {
                throw new \RuntimeException(
                    'Impossible de créer le dossier QR Code : '
                    . $directory
                );
            }
        }

        // =====================================================
        // ÉCRITURE
        // =====================================================

        if (!is_writable($directory)) {
            throw new \RuntimeException(
                'Le dossier QR Code n\'est pas accessible en écriture : '
                . $directory
            );
        }

        // =====================================================
        // LOG POUR DEBUG
        // =====================================================

        error_log(
            'QR CODE DATA: ' . $data
        );

        error_log(
            'QR CODE PATH: ' . $path
        );

        // =====================================================
        // QR CODE
        // =====================================================

        $qrCode = new QrCode(
            data: $data,
            size: 300,
            margin: 10
        );

        // =====================================================
        // WRITER
        // =====================================================

        $writer = new PngWriter();

        // =====================================================
        // GENERATE
        // =====================================================

        $result = $writer->write(
            $qrCode
        );

        // =====================================================
        // SAVE
        // =====================================================

        $result->saveToFile(
            $path
        );

        // =====================================================
        // VERIFY
        // =====================================================

        if (!file_exists($path)) {
            throw new \RuntimeException(
                'Le fichier QR Code n\'a pas été créé : '
                . $path
            );
        }

        if (filesize($path) === 0) {
            throw new \RuntimeException(
                'Le fichier QR Code est vide : '
                . $path
            );
        }

        // =====================================================
        // RETURN
        // =====================================================

        return basename($path);
    }
}