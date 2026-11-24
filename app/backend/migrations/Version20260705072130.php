<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260705072130 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE atelier ADD phone VARCHAR(30) DEFAULT NULL, ADD adresse VARCHAR(255) DEFAULT NULL, ADD ville VARCHAR(100) DEFAULT NULL, ADD gouvernorat VARCHAR(100) DEFAULT NULL, ADD code_postal VARCHAR(10) DEFAULT NULL, ADD responsable_nom VARCHAR(255) DEFAULT NULL, ADD responsable_phone VARCHAR(30) DEFAULT NULL, ADD description LONGTEXT DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE atelier DROP phone, DROP adresse, DROP ville, DROP gouvernorat, DROP code_postal, DROP responsable_nom, DROP responsable_phone, DROP description');
    }
}
