<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260630132308 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE atelier ADD ville VARCHAR(100) NOT NULL, ADD gouvernorat VARCHAR(100) NOT NULL, ADD code_postal VARCHAR(20) NOT NULL, ADD responsable_nom VARCHAR(100) NOT NULL, ADD responsable_phone VARCHAR(20) NOT NULL, ADD description LONGTEXT DEFAULT NULL, ADD password VARCHAR(255) NOT NULL');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE atelier DROP ville, DROP gouvernorat, DROP code_postal, DROP responsable_nom, DROP responsable_phone, DROP description, DROP password');
    }
}
