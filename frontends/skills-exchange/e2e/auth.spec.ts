import { test, expect } from '@playwright/test'

test('affiche la page de connexion quand on n’est pas connecté', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole('heading', { name: 'Bourse aux compétences' })).toBeVisible()
})

test('refuse des identifiants invalides avec un message d’erreur', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill('mona@example.com')
  await page.getByLabel('Mot de passe').fill('mauvais')
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page.getByText('Email ou mot de passe incorrect')).toBeVisible()
  await expect(page).toHaveURL(/\/login$/)
})

test('connecte un utilisateur, navigue puis se déconnecte', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill('mona@example.com')
  await page.getByLabel('Mot de passe').fill('mona123')
  await page.getByRole('button', { name: 'Se connecter' }).click()

  await expect(page.getByRole('heading', { name: 'Trouver un mentor' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Statistiques' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Utilisateurs' })).toHaveCount(0)

  await page.getByRole('link', { name: 'Demandes' }).click()
  await expect(page).toHaveURL(/\/requests$/)
  await expect(page.getByRole('heading', { name: 'Demandes' })).toBeVisible()

  await page.getByRole('button', { name: 'Déconnexion' }).click()
  await expect(page).toHaveURL(/\/login$/)
})

test('préserve les comptes de démonstration et permet le CRUD admin', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByRole('row')).toHaveCount(6)
  for (const email of ['admin@example.com', 'mona@example.com', 'max@example.com', 'alice@example.com', 'bob@example.com']) {
    await expect(page.getByText(email)).toBeVisible()
  }
  await page.getByRole('button', { name: 'Utiliser' }).first().click()
  await page.getByRole('button', { name: 'Se connecter' }).click()

  await page.getByRole('link', { name: 'Utilisateurs' }).click()
  await expect(page).toHaveURL(/\/users$/)
  await expect(page.getByRole('heading', { name: 'Gestion des utilisateurs' })).toBeVisible()

  await page.getByRole('button', { name: 'Créer un utilisateur' }).click()
  await page.getByLabel('Nom affiché').fill('Nouveau Compte')
  await page.getByLabel('E-mail').fill('nouveau@example.com')
  await page.getByLabel('Mot de passe').fill('nouveau123')
  await page.getByRole('button', { name: 'Créer', exact: true }).click()

  const createdRow = page.getByRole('row').filter({ hasText: 'Nouveau Compte' })
  await expect(createdRow).toBeVisible()
  await createdRow.getByRole('button', { name: 'Modifier' }).click()
  await page.getByLabel('Nom affiché').fill('Compte Modifié')
  await page.getByRole('button', { name: 'Enregistrer' }).click()

  const updatedRow = page.getByRole('row').filter({ hasText: 'Compte Modifié' })
  await expect(updatedRow).toBeVisible()
  page.once('dialog', (dialog) => dialog.accept())
  await updatedRow.getByRole('button', { name: 'Supprimer' }).click()
  await expect(page.getByRole('row').filter({ hasText: 'Compte Modifié' })).toHaveCount(0)
})
