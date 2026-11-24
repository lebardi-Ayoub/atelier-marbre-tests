<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260907153610 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add schema drawing to commande';
    }

    public function up(Schema $schema): void
    {
        $columnExists = $this->connection->fetchOne(
            "SELECT COUNT(*)
             FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE()
             AND TABLE_NAME = 'commande'
             AND COLUMN_NAME = 'schema_dessin'"
        );

        if ((int) $columnExists === 0) {
            $this->addSql(
                'ALTER TABLE commande
                 ADD schema_dessin JSON DEFAULT NULL
                 COMMENT \'(DC2Type:json)\''
            );
        }
    }

    public function down(Schema $schema): void
    {
        $columnExists = $this->connection->fetchOne(
            "SELECT COUNT(*)
             FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE()
             AND TABLE_NAME = 'commande'
             AND COLUMN_NAME = 'schema_dessin'"
        );

        if ((int) $columnExists > 0) {
            $this->addSql(
                'ALTER TABLE commande DROP schema_dessin'
            );
        }
    }
}