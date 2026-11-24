<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261023112208 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE paiement_abonnement (id INT AUTO_INCREMENT NOT NULL, abonnement_id INT NOT NULL, montant DOUBLE PRECISION NOT NULL, statut VARCHAR(30) NOT NULL, methode VARCHAR(30) DEFAULT NULL, date_paiement DATETIME DEFAULT NULL, created_at DATETIME NOT NULL, INDEX IDX_A3DD064BF1D74413 (abonnement_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('ALTER TABLE paiement_abonnement ADD CONSTRAINT FK_A3DD064BF1D74413 FOREIGN KEY (abonnement_id) REFERENCES abonnement (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE paiement_abonnement DROP FOREIGN KEY FK_A3DD064BF1D74413');
        $this->addSql('DROP TABLE paiement_abonnement');
    }
}
