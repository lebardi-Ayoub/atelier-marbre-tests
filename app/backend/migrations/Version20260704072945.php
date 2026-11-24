<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260704072945 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE commande DROP FOREIGN KEY FK_6EEAA67D82E2CF35');
        $this->addSql('ALTER TABLE commande DROP FOREIGN KEY FK_6EEAA67D19EB6921');
        $this->addSql('DROP INDEX IDX_6EEAA67D82E2CF35 ON commande');
        $this->addSql('DROP INDEX IDX_6EEAA67D19EB6921 ON commande');
        $this->addSql('ALTER TABLE commande ADD reference VARCHAR(255) NOT NULL, ADD largeur DOUBLE PRECISION NOT NULL, ADD surface DOUBLE PRECISION NOT NULL, ADD prix_m2 DOUBLE PRECISION NOT NULL, ADD total_price DOUBLE PRECISION NOT NULL, ADD avance DOUBLE PRECISION NOT NULL, ADD statut_avancement VARCHAR(50) NOT NULL, ADD notes LONGTEXT DEFAULT NULL, ADD photos JSON DEFAULT NULL COMMENT \'(DC2Type:json)\', ADD date_livraison VARCHAR(255) DEFAULT NULL, DROP client_id, DROP atelier_id, CHANGE type_marbre type_marbre VARCHAR(100) NOT NULL, CHANGE prix longueur DOUBLE PRECISION NOT NULL, CHANGE statut statut_paiement VARCHAR(50) NOT NULL');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_6EEAA67DAEA34913 ON commande (reference)');
        $this->addSql('ALTER TABLE stock DROP longueur, DROP largeur');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('DROP INDEX UNIQ_6EEAA67DAEA34913 ON commande');
        $this->addSql('ALTER TABLE commande ADD client_id INT NOT NULL, ADD atelier_id INT NOT NULL, ADD prix DOUBLE PRECISION NOT NULL, ADD statut VARCHAR(50) NOT NULL, DROP reference, DROP longueur, DROP largeur, DROP surface, DROP prix_m2, DROP total_price, DROP avance, DROP statut_paiement, DROP statut_avancement, DROP notes, DROP photos, DROP date_livraison, CHANGE type_marbre type_marbre VARCHAR(255) NOT NULL');
        $this->addSql('ALTER TABLE commande ADD CONSTRAINT FK_6EEAA67D82E2CF35 FOREIGN KEY (atelier_id) REFERENCES atelier (id)');
        $this->addSql('ALTER TABLE commande ADD CONSTRAINT FK_6EEAA67D19EB6921 FOREIGN KEY (client_id) REFERENCES client (id)');
        $this->addSql('CREATE INDEX IDX_6EEAA67D82E2CF35 ON commande (atelier_id)');
        $this->addSql('CREATE INDEX IDX_6EEAA67D19EB6921 ON commande (client_id)');
        $this->addSql('ALTER TABLE stock ADD longueur DOUBLE PRECISION NOT NULL, ADD largeur DOUBLE PRECISION NOT NULL');
    }
}
