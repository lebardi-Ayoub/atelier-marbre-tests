<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260907161001 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE atelier ADD is_open TINYINT(1) NOT NULL');
        $this->addSql('ALTER TABLE stock DROP FOREIGN KEY FK_4B36566082E2CF35');
        $this->addSql('DROP INDEX fk_4b36566082e2cf35 ON stock');
        $this->addSql('CREATE INDEX IDX_4B36566082E2CF35 ON stock (atelier_id)');
        $this->addSql('ALTER TABLE stock ADD CONSTRAINT FK_4B36566082E2CF35 FOREIGN KEY (atelier_id) REFERENCES atelier (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE atelier DROP is_open');
        $this->addSql('ALTER TABLE stock DROP FOREIGN KEY FK_4B36566082E2CF35');
        $this->addSql('DROP INDEX idx_4b36566082e2cf35 ON stock');
        $this->addSql('CREATE INDEX FK_4B36566082E2CF35 ON stock (atelier_id)');
        $this->addSql('ALTER TABLE stock ADD CONSTRAINT FK_4B36566082E2CF35 FOREIGN KEY (atelier_id) REFERENCES atelier (id) ON DELETE CASCADE');
    }
}
