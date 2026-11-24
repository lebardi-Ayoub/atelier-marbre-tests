<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260906104901 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add atelier ownership to stock safely';
    }

    public function up(Schema $schema): void
    {
        // =====================================================
        // 1. Vérifier si atelier_id existe déjà
        // =====================================================

        $columnExists = $this->connection->fetchOne(
            "SELECT COUNT(*)
             FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE()
             AND TABLE_NAME = 'stock'
             AND COLUMN_NAME = 'atelier_id'"
        );

        // Ajouter seulement si la colonne n'existe pas
        if ((int) $columnExists === 0) {
            $this->addSql(
                'ALTER TABLE stock ADD atelier_id INT DEFAULT NULL'
            );
        }

        // =====================================================
        // 2. Vérifier qu'il existe au moins un atelier
        // =====================================================

        $atelierCount = $this->connection->fetchOne(
            'SELECT COUNT(*) FROM atelier'
        );

        if ((int) $atelierCount === 0) {
            throw new \RuntimeException(
                'Impossible de migrer les stocks : aucun atelier existe dans la table atelier.'
            );
        }

        // =====================================================
        // 3. Donner les stocks existants au premier atelier
        // =====================================================

        $this->addSql(
            'UPDATE stock
             SET atelier_id = (
                 SELECT id
                 FROM (
                     SELECT MIN(id) AS id
                     FROM atelier
                 ) AS first_atelier
             )
             WHERE atelier_id IS NULL'
        );

        // =====================================================
        // 4. Vérifier si la Foreign Key existe déjà
        // =====================================================

        $foreignKeyExists = $this->connection->fetchOne(
            "SELECT COUNT(*)
             FROM information_schema.TABLE_CONSTRAINTS
             WHERE CONSTRAINT_SCHEMA = DATABASE()
             AND TABLE_NAME = 'stock'
             AND CONSTRAINT_NAME = 'FK_4B36566082E2CF35'
             AND CONSTRAINT_TYPE = 'FOREIGN KEY'"
        );

        if ((int) $foreignKeyExists === 0) {
            $this->addSql(
                'ALTER TABLE stock
                 ADD CONSTRAINT FK_4B36566082E2CF35
                 FOREIGN KEY (atelier_id)
                 REFERENCES atelier (id)
                 ON DELETE CASCADE'
            );
        }

        // =====================================================
        // 5. Vérifier si l'index existe déjà
        // =====================================================

        $indexExists = $this->connection->fetchOne(
            "SELECT COUNT(*)
             FROM information_schema.STATISTICS
             WHERE TABLE_SCHEMA = DATABASE()
             AND TABLE_NAME = 'stock'
             AND INDEX_NAME = 'IDX_4B36566082E2CF35'"
        );

        if ((int) $indexExists === 0) {
            $this->addSql(
                'CREATE INDEX IDX_4B36566082E2CF35
                 ON stock (atelier_id)'
            );
        }

        // =====================================================
        // 6. Rendre atelier_id obligatoire seulement si nécessaire
        // =====================================================

        $this->addSql(
            'ALTER TABLE stock
             MODIFY atelier_id INT NOT NULL'
        );
    }

    public function down(Schema $schema): void
    {
        // Vérifier si la Foreign Key existe
        $foreignKeyExists = $this->connection->fetchOne(
            "SELECT COUNT(*)
             FROM information_schema.TABLE_CONSTRAINTS
             WHERE CONSTRAINT_SCHEMA = DATABASE()
             AND TABLE_NAME = 'stock'
             AND CONSTRAINT_NAME = 'FK_4B36566082E2CF35'
             AND CONSTRAINT_TYPE = 'FOREIGN KEY'"
        );

        if ((int) $foreignKeyExists > 0) {
            $this->addSql(
                'ALTER TABLE stock
                 DROP FOREIGN KEY FK_4B36566082E2CF35'
            );
        }

        // Vérifier si l'index existe
        $indexExists = $this->connection->fetchOne(
            "SELECT COUNT(*)
             FROM information_schema.STATISTICS
             WHERE TABLE_SCHEMA = DATABASE()
             AND TABLE_NAME = 'stock'
             AND INDEX_NAME = 'IDX_4B36566082E2CF35'"
        );

        if ((int) $indexExists > 0) {
            $this->addSql(
                'DROP INDEX IDX_4B36566082E2CF35 ON stock'
            );
        }

        // Supprimer atelier_id seulement s'il existe
        $columnExists = $this->connection->fetchOne(
            "SELECT COUNT(*)
             FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE()
             AND TABLE_NAME = 'stock'
             AND COLUMN_NAME = 'atelier_id'"
        );

        if ((int) $columnExists > 0) {
            $this->addSql(
                'ALTER TABLE stock DROP atelier_id'
            );
        }
    }
}