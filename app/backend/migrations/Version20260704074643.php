<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260704074643 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE atelier DROP FOREIGN KEY FK_E1BB1823A76ED395');
        $this->addSql('DROP INDEX UNIQ_E1BB1823A76ED395 ON atelier');
        $this->addSql('ALTER TABLE atelier DROP user_id');
        $this->addSql('ALTER TABLE commande ADD atelier_id INT DEFAULT NULL, ADD client_id INT DEFAULT NULL, DROP quantite, DROP statut_paiement, DROP avance, DROP statut_avancement, DROP notes, DROP photos, CHANGE date_livraison date_livraison DATETIME DEFAULT NULL');
        $this->addSql('ALTER TABLE commande ADD CONSTRAINT FK_6EEAA67D82E2CF35 FOREIGN KEY (atelier_id) REFERENCES atelier (id)');
        $this->addSql('ALTER TABLE commande ADD CONSTRAINT FK_6EEAA67D19EB6921 FOREIGN KEY (client_id) REFERENCES client (id)');
        $this->addSql('CREATE INDEX IDX_6EEAA67D82E2CF35 ON commande (atelier_id)');
        $this->addSql('CREATE INDEX IDX_6EEAA67D19EB6921 ON commande (client_id)');
        $this->addSql('ALTER TABLE user DROP FOREIGN KEY FK_8D93D64982E2CF35');
        $this->addSql('DROP INDEX UNIQ_8D93D64982E2CF35 ON user');
        $this->addSql('ALTER TABLE user DROP atelier_id');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE atelier ADD user_id INT DEFAULT NULL');
        $this->addSql('ALTER TABLE atelier ADD CONSTRAINT FK_E1BB1823A76ED395 FOREIGN KEY (user_id) REFERENCES user (id)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_E1BB1823A76ED395 ON atelier (user_id)');
        $this->addSql('ALTER TABLE commande DROP FOREIGN KEY FK_6EEAA67D82E2CF35');
        $this->addSql('ALTER TABLE commande DROP FOREIGN KEY FK_6EEAA67D19EB6921');
        $this->addSql('DROP INDEX IDX_6EEAA67D82E2CF35 ON commande');
        $this->addSql('DROP INDEX IDX_6EEAA67D19EB6921 ON commande');
        $this->addSql('ALTER TABLE commande ADD quantite INT NOT NULL, ADD statut_paiement VARCHAR(50) NOT NULL, ADD avance DOUBLE PRECISION NOT NULL, ADD statut_avancement VARCHAR(50) NOT NULL, ADD notes LONGTEXT DEFAULT NULL, ADD photos JSON DEFAULT NULL COMMENT \'(DC2Type:json)\', DROP atelier_id, DROP client_id, CHANGE date_livraison date_livraison VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE `user` ADD atelier_id INT DEFAULT NULL');
        $this->addSql('ALTER TABLE `user` ADD CONSTRAINT FK_8D93D64982E2CF35 FOREIGN KEY (atelier_id) REFERENCES atelier (id) ON DELETE SET NULL');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_8D93D64982E2CF35 ON `user` (atelier_id)');
    }
}
