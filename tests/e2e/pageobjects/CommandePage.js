export class CommandePage {
  constructor(page) {
    this.page = page;
    this.btnNouvelleCommande = page.locator('[data-testid="btn-new-commande"]');
    this.inputClientName = page.locator('[data-testid="input-client-name"]');
    this.inputLongueur = page.locator('[data-testid="input-longueur"]');
    this.inputLargeur = page.locator('[data-testid="input-largeur"]');
    this.btnSubmit = page.locator('[data-testid="btn-submit-commande"]');
    this.btnLogout = page.locator('[data-testid="btn-logout"]');
  }

  async creerCommande(nom, longueur, largeur) {
    await this.btnNouvelleCommande.click();
    await this.inputClientName.fill(nom);
    await this.inputLongueur.fill(longueur);
    await this.inputLargeur.fill(largeur);
    await this.btnSubmit.click();
  }

  async logout() {
    await this.btnLogout.click();
  }
}