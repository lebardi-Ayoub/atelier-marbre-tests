import { test, expect } from '@playwright/test';
import { LoginPage } from './pageobjects/LoginPage';
import { CommandePage } from './pageobjects/CommandePage';

test.describe('Parcours Critique - Atelier Marbre', () => {
  
  test('Connexion -> Création -> Vérification -> Déconnexion', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const commandePage = new CommandePage(page);

    // 1. Connexion
    await loginPage.goto();
    await loginPage.login('ahmed3amar08@gmail.com', '123456'); // Beddel b'compte mte3ek
    
    // Attente explicite
    await expect(page).toHaveURL(/.*dashboard/);

    // 2. Création
    const nomClientTest = 'Client E2E ' + Date.now();
    await commandePage.creerCommande(nomClientTest, '100', '50');
    await expect(page.locator('text=Commande créée')).toBeVisible({ timeout: 5000 });

    // 3. Vérification
    await expect(page.locator(`text=${nomClientTest}`)).toBeVisible();

    // 4. Déconnexion
    await commandePage.logout();
    await expect(page).toHaveURL(/.*login/);
  });
});