<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260701074154 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE atelier CHANGE adresse adresse VARCHAR(255) DEFAULT NULL, CHANGE phone phone VARCHAR(20) DEFAULT NULL, CHANGE ville ville VARCHAR(100) DEFAULT NULL, CHANGE gouvernorat gouvernorat VARCHAR(100) DEFAULT NULL, CHANGE code_postal code_postal VARCHAR(20) DEFAULT NULL, CHANGE responsable_nom responsable_nom VARCHAR(100) DEFAULT NULL, CHANGE responsable_phone responsable_phone VARCHAR(20) DEFAULT NULL');
        $this->addSql('ALTER TABLE user CHANGE roles roles JSON NOT NULL COMMENT \'(DC2Type:json)\'');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE atelier CHANGE adresse adresse VARCHAR(255) NOT NULL, CHANGE phone phone VARCHAR(20) NOT NULL, CHANGE ville ville VARCHAR(100) NOT NULL, CHANGE gouvernorat gouvernorat VARCHAR(100) NOT NULL, CHANGE code_postal code_postal VARCHAR(20) NOT NULL, CHANGE responsable_nom responsable_nom VARCHAR(100) NOT NULL, CHANGE responsable_phone responsable_phone VARCHAR(20) NOT NULL');
        $this->addSql('ALTER TABLE `user` CHANGE roles roles LONGTEXT NOT NULL');
    }
}
