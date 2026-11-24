<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260705091851 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE commande ADD stock_id INT DEFAULT NULL, ADD client_name VARCHAR(100) NOT NULL, ADD phone VARCHAR(30) DEFAULT NULL, ADD email VARCHAR(180) DEFAULT NULL, ADD adresse VARCHAR(255) DEFAULT NULL, ADD type_projet VARCHAR(100) DEFAULT NULL, ADD finition VARCHAR(50) DEFAULT NULL, ADD quantite INT NOT NULL, ADD advance DOUBLE PRECISION DEFAULT NULL, ADD notes LONGTEXT DEFAULT NULL, ADD date DATE DEFAULT NULL, ADD livraison DATE DEFAULT NULL');
        $this->addSql('ALTER TABLE commande ADD CONSTRAINT FK_6EEAA67DDCD6110 FOREIGN KEY (stock_id) REFERENCES stock (id)');
        $this->addSql('CREATE INDEX IDX_6EEAA67DDCD6110 ON commande (stock_id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE commande DROP FOREIGN KEY FK_6EEAA67DDCD6110');
        $this->addSql('DROP INDEX IDX_6EEAA67DDCD6110 ON commande');
        $this->addSql('ALTER TABLE commande DROP stock_id, DROP client_name, DROP phone, DROP email, DROP adresse, DROP type_projet, DROP finition, DROP quantite, DROP advance, DROP notes, DROP date, DROP livraison');
    }
}
