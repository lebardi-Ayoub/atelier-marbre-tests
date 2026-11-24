<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260905113048 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Synchronisation de qr_token déjà présent dans la table commande';
    }

    public function up(Schema $schema): void
    {
        // qr_token existe déjà dans la base de données.
        // L'index UNIQUE existe également.
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP INDEX UNIQ_6EEAA67D1AE26361 ON commande');
        $this->addSql('ALTER TABLE commande DROP qr_token');
    }
}