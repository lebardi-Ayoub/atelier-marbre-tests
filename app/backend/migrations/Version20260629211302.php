<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260629211302 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE atelier DROP password, DROP created_at, CHANGE email email VARCHAR(180) NOT NULL');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_E1BB1823E7927C74 ON atelier (email)');
        $this->addSql('ALTER TABLE client ADD atelier_id INT NOT NULL');
        $this->addSql('ALTER TABLE client ADD CONSTRAINT FK_C744045582E2CF35 FOREIGN KEY (atelier_id) REFERENCES atelier (id)');
        $this->addSql('CREATE INDEX IDX_C744045582E2CF35 ON client (atelier_id)');
        $this->addSql('ALTER TABLE commande ADD atelier_id INT NOT NULL, DROP nom_client, DROP telephone, DROP description');
        $this->addSql('ALTER TABLE commande ADD CONSTRAINT FK_6EEAA67D82E2CF35 FOREIGN KEY (atelier_id) REFERENCES atelier (id)');
        $this->addSql('CREATE INDEX IDX_6EEAA67D82E2CF35 ON commande (atelier_id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('DROP INDEX UNIQ_E1BB1823E7927C74 ON atelier');
        $this->addSql('ALTER TABLE atelier ADD password VARCHAR(255) NOT NULL, ADD created_at DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', CHANGE email email VARCHAR(180) DEFAULT NULL');
        $this->addSql('ALTER TABLE client DROP FOREIGN KEY FK_C744045582E2CF35');
        $this->addSql('DROP INDEX IDX_C744045582E2CF35 ON client');
        $this->addSql('ALTER TABLE client DROP atelier_id');
        $this->addSql('ALTER TABLE commande DROP FOREIGN KEY FK_6EEAA67D82E2CF35');
        $this->addSql('DROP INDEX IDX_6EEAA67D82E2CF35 ON commande');
        $this->addSql('ALTER TABLE commande ADD nom_client VARCHAR(255) NOT NULL, ADD telephone VARCHAR(255) NOT NULL, ADD description LONGTEXT DEFAULT NULL, DROP atelier_id');
    }
}
