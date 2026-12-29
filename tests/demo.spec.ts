import { expect, test, type Page } from '@playwright/test'

const workspace = {
  team: [
    '',
    '/deplacements',
    '/deplacements/rabat-camp',
    '/equipe',
    '/catalogue/lodging',
    '/catalogue/transport',
    '/catalogue/venues',
    '/catalogue/extras',
    '/reservations',
    '/programme',
    '/budget',
    '/intelligence',
    '/notifications',
    '/assistance',
    '/profil',
  ],
  partner: [
    '',
    '/etablissement',
    '/services',
    '/reservations',
    '/notifications',
    '/assistance',
    '/profil',
  ],
  admin: [
    '',
    '/equipes',
    '/partenaires',
    '/utilisateurs',
    '/services',
    '/destinations',
    '/deplacements',
    '/reservations',
    '/assistance',
    '/profil',
  ],
}
const accounts = {
  team: 'equipe@tti.demo',
  partner: 'partenaire@tti.demo',
  admin: 'admin@tti.demo',
}
async function signIn(page: Page, role: keyof typeof accounts) {
  await page.goto('/connexion')
  await page
    .getByRole('button', {
      name: new RegExp(accounts[role].replace('.', '\\.')),
    })
    .click()
  await expect(page).toHaveURL(new RegExp('/espace/' + role + '$'))
}
async function checkImages(page: Page) {
  const images = page.locator('main img')
  for (const img of await images.all()) {
    await img.scrollIntoViewIfNeeded()
    await expect
      .poll(() =>
        img.evaluate((element) => (element as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0)
  }
  await expect(page.locator('main img')).toHaveCount(await images.count())
  await expect(page.locator('main .photo-fallback')).toHaveCount(0)
}
test('site public, destinations, langues, photos et navigation mobile', async ({
  page,
}) => {
  test.setTimeout(60000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  for (const path of [
    '/',
    '/destinations',
    '/hebergement',
    '/transport',
    '/installations',
    '/restauration',
    '/sante',
    '/partenaires',
    '/a-propos',
    '/contact',
    '/connexion',
    '/inscription',
    '/inconnue',
  ]) {
    await page.goto(path)
    await expect(
      page.getByRole('main').getByRole('heading', { level: 1 }).first(),
    ).toBeVisible()
    await checkImages(page)
  }
  for (const id of [
    'rabat',
    'marrakech',
    'casablanca',
    'tanger',
    'agadir',
    'fes',
  ]) {
    await page.goto('/destinations/' + id)
    await expect(page.locator('.destination-cover img')).toBeVisible()
    await checkImages(page)
  }
  await page.goto('/hebergement')
  const accommodation = page.getByRole('checkbox', { name: 'Comparer' })
  await accommodation.nth(0).check()
  await accommodation.nth(1).check()
  await page.getByRole('button', { name: 'Comparer (2)' }).click()
  await expect(page.getByRole('dialog').getByRole('row')).toHaveCount(3)
  await page.getByRole('button', { name: 'Fermer' }).click()
  await page.goto('/destinations/fes')
  await page.getByRole('button', { name: 'EN', exact: true }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { name: 'Fez' })).toBeVisible()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Main menu' }).click()
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Destinations' })
    .click()
  await expect(page).toHaveURL(/destinations$/)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390)
  await page.goto('/a-propos')
  await expect(
    page.getByRole('link', { name: 'Watch on YouTube' }),
  ).toHaveAttribute('href', /youtube\.com\/watch/)
  await page.route('https://www.youtube-nocookie.com/**', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<title>YouTube embed request</title>',
    }),
  )
  await page.getByRole('button', { name: 'Load YouTube video' }).click()
  await expect(page.locator('iframe')).toHaveAttribute(
    'src',
    /youtube-nocookie\.com\/embed/,
  )
  await page.getByRole('combobox', { name: 'Video' }).selectOption('JQvzrOvuJfw')
  await page.getByRole('button', { name: 'Load YouTube video' }).click()
  await expect(page.locator('iframe')).toHaveAttribute('src', /JQvzrOvuJfw$/)
  await page.setViewportSize({ width: 768, height: 1024 })
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(768)
  await page.setViewportSize({ width: 320, height: 640 })
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
  expect(errors).toEqual([])
})
for (const role of ['team', 'partner', 'admin'] as const) {
  test('routes et protection du rôle ' + role, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    await page.goto('/espace/' + role)
    await expect(page).toHaveURL(/connexion$/)
    await signIn(page, role)
    for (const path of workspace[role]) {
      await page.goto('/espace/' + role + path)
      await expect(
        page.getByRole('main').getByRole('heading', { level: 1 }),
      ).toBeVisible({ timeout: 10000 })
    }
    await page.getByRole('button', { name: 'EN', exact: true }).click()
    await expect(
      page.getByRole('heading', { name: 'My profile' }),
    ).toBeVisible()
    await page.setViewportSize({ width: 390, height: 844 })
    await page.getByRole('button', { name: 'Workspace menu' }).click()
    await page.getByRole('link', { name: 'Dashboard' }).click()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390)
    await page.goto('/espace/' + (role === 'team' ? 'admin' : 'team'))
    await expect(page).toHaveURL(new RegExp('/espace/' + role + '$'))
    expect(errors).toEqual([])
  })
}
test('CRUD, persistance, calendrier, génération, facture et réservation inter-rôles', async ({
  page,
}) => {
  test.setTimeout(60000)
  await signIn(page, 'team')
  await page.goto('/espace/team/deplacements?new=1')
  const modal = page.getByRole('dialog')
  await modal.getByLabel('Nom', { exact: true }).fill('Stage QA')
  await modal.getByLabel('Destination').selectOption('rabat')
  await modal.getByLabel('Sport', { exact: true }).selectOption('football')
  await modal.getByLabel('Type').selectOption('camp')
  await modal.getByLabel('Participants').fill('12')
  await modal.getByLabel('Budget prévu').fill('5000')
  await modal.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('link', { name: 'Stage QA' })).toBeVisible()
  await page.goto('/espace/team/deplacements')
  let row = page.getByRole('row', { name: /Stage QA/ })
  await row.getByRole('button', { name: 'Modifier' }).click()
  await modal.getByLabel('Nom', { exact: true }).fill('Stage QA vérifié')
  await modal.getByRole('button', { name: 'Enregistrer' }).click()
  await page.reload()
  row = page.getByRole('row', { name: /Stage QA vérifié/ })
  await expect(row).toBeVisible()
  page.once('dialog', (dialog) => dialog.accept())
  await row.getByRole('button', { name: 'Supprimer' }).click()
  await expect(row).toHaveCount(0)
  await page.goto('/espace/team/equipe')
  await page.getByRole('button', { name: 'Ajouter' }).click()
  await modal.getByLabel('Nom', { exact: true }).fill('Membre QA')
  await modal.getByLabel('Adresse e-mail').fill('qa@example.test')
  await modal.getByLabel('Rôle').selectOption('staff')
  await modal.getByRole('button', { name: 'Enregistrer' }).click()
  const member = page.getByRole('row', { name: /Membre QA/ })
  await member.getByRole('button', { name: 'Modifier' }).click()
  await modal.getByLabel('Rôle').selectOption('coach')
  await modal.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(member).toContainText('Entraîneur')
  page.once('dialog', (dialog) => dialog.accept())
  await member.getByRole('button', { name: 'Supprimer' }).click()
  await expect(member).toHaveCount(0)
  await page.goto('/espace/team/catalogue/extras')
  const offer = page
    .locator('article')
    .filter({ hasText: 'Atlas Récupération' })
  await offer.getByRole('checkbox', { name: 'Comparer' }).check()
  await page.getByRole('button', { name: 'Comparer (1)' }).click()
  await expect(modal.getByText('Atlas Récupération')).toBeVisible()
  await modal.getByRole('button', { name: 'Fermer' }).click()
  await offer.getByRole('button', { name: 'Voir les détails' }).click()
  await modal.getByRole('button', { name: 'Réserver', exact: true }).click()
  await modal.getByRole('button', { name: 'Envoyer la demande' }).click()
  await expect(page.getByRole('status')).toContainText(
    'Demande de réservation enregistrée',
  )
  await signIn(page, 'partner')
  await page.goto('/espace/partner/reservations')
  await page
    .getByRole('row', { name: /Atlas Récupération/ })
    .getByRole('button', { name: 'Accepter' })
    .click()
  await page
    .getByRole('row', { name: /Stade Prince/ })
    .getByRole('button', { name: 'Refuser' })
    .click()
  await signIn(page, 'team')
  await page.goto('/espace/team/reservations')
  await expect(
    page.getByRole('row', { name: /Atlas Récupération/ }),
  ).toContainText('Confirmée')
  await expect(page.getByRole('row', { name: /Stade Prince/ })).toContainText(
    'Refusée',
  )
  await page.goto('/espace/team/programme')
  await page.getByRole('button', { name: 'Calendrier' }).click()
  await expect(
    page.getByRole('button', { name: /activité/ }).first(),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Ajouter' }).click()
  await modal.getByLabel('Activité').selectOption('training')
  await modal.getByLabel('Informations complémentaires').fill('Séance QA')
  await modal.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('row', { name: /Séance QA/ })).toBeVisible()
  await page.goto('/espace/team/intelligence')
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Générer le programme' }).click()
  await expect(page.getByRole('status')).toContainText('Programme enregistré')
  await page.goto('/espace/team/budget')
  await page
    .getByRole('button', { name: 'Imprimer la facture' })
    .first()
    .click()
  await expect(modal.getByRole('heading', { name: /TTI/ })).toBeVisible()
  await page.evaluate(() => {
    window.print = () => {
      document.body.dataset.printed = 'yes'
    }
  })
  await modal.getByRole('button', { name: 'Imprimer la facture' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-printed', 'yes')
})
test('inscription, assistance, profil et réinitialisation locale', async ({
  page,
}) => {
  await page.goto('/inscription')
  await page.getByLabel('Nom', { exact: true }).fill('Compte QA')
  await page.getByLabel('Club ou établissement').fill('Club QA')
  await page.getByLabel('Destination').selectOption('rabat')
  await page.getByLabel('Adresse e-mail').fill('team@example.test')
  await page.getByLabel('Mot de passe').fill('Demo2026!')
  await page.getByRole('button', { name: 'Inscription', exact: true }).click()
  await expect(page).toHaveURL(/espace\/team$/)
  await page.goto('/espace/team/profil')
  await page.getByLabel('Nom', { exact: true }).fill('Compte modifié')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('status')).toBeVisible()
  await page.getByRole('button', { name: 'Déconnexion' }).click()
  await expect(page).toHaveURL(/\/$/)
  await page.goto('/connexion')
  await page.getByLabel('Adresse e-mail').fill('team@example.test')
  await page.getByLabel('Mot de passe').fill('Demo2026!')
  await page.getByRole('button', { name: 'Connexion', exact: true }).click()
  await expect(
    page.getByRole('banner').getByText('Compte modifié'),
  ).toBeVisible()
  await page.goto('/espace/team/assistance')
  await page.getByRole('button', { name: 'Nouvelle demande' }).click()
  await page.getByLabel('Sujet').fill('Demande QA')
  await page.getByLabel('Message').fill('Besoin de coordination')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await signIn(page, 'admin')
  await page.goto('/espace/admin/partenaires')
  await page.getByRole('button', { name: 'Vérifier', exact: true }).click()
  await expect(
    page.getByRole('row', { name: /Atlas Logistique Sport/ }),
  ).toContainText('Vérifié pour la démo')
  await page.goto('/espace/admin/assistance')
  await page.getByRole('button', { name: 'Voir les détails' }).click()
  await page.getByLabel('Message').fill('Coordination confirmée')
  await page.getByRole('button', { name: 'Répondre' }).click()
  await page.getByRole('button', { name: 'Résoudre' }).click()
  await expect(page.getByRole('dialog')).toContainText('Résolue')
  await page.goto('/')
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Réinitialiser la démo' }).click()
  await page.goto('/espace/admin')
  await expect(page).toHaveURL(/connexion$/)
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('tti.database.v1')!).tickets,
    ),
  ).toEqual([])
})

test('CRUD d’une destination et publication d’une offre partenaire', async ({
  page,
}) => {
  await signIn(page, 'admin')
  await page.goto('/espace/admin/destinations')
  const modal = page.getByRole('dialog')
  await page.getByRole('button', { name: 'Ajouter' }).click()
  await modal.getByLabel('Nom FR').fill('Meknès')
  await modal.getByLabel('Nom EN').fill('Meknes')
  await modal.getByLabel('Région').fill('Fès-Meknès')
  await modal.getByLabel('Description FR').fill('Destination de test')
  await modal.getByLabel('Description EN').fill('Test destination')
  await modal.getByRole('button', { name: 'Enregistrer' }).click()
  const city = page.getByRole('row', { name: /^Meknès/ })
  await city.getByRole('button', { name: 'Modifier' }).click()
  await modal.getByLabel('Région').fill('Région QA')
  await modal.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(city).toContainText('Région QA')
  page.once('dialog', (dialog) => dialog.accept())
  await city.getByRole('button', { name: 'Supprimer' }).click()
  await expect(city).toHaveCount(0)

  await signIn(page, 'partner')
  await page.goto('/espace/partner/services')
  await page.getByRole('button', { name: 'Ajouter' }).click()
  await modal.getByLabel('Nom', { exact: true }).fill('Autocar QA')
  await modal.getByLabel('Destination').selectOption('rabat')
  await modal.getByLabel('Type').selectOption('transport/coach')
  await modal.getByLabel('Capacité').fill('45')
  await modal.getByLabel('Tarif indicatif').fill('2400')
  await modal.getByLabel('Distance indicative (km)').fill('7')
  await modal.getByRole('button', { name: 'Enregistrer' }).click()
  await page.goto('/transport')
  await expect(page.getByRole('heading', { name: 'Autocar QA' })).toBeVisible()
  await page.goto('/espace/partner/services')
  const offer = page.getByRole('row', { name: /Autocar QA/ })
  await offer.getByRole('button', { name: 'Modifier' }).click()
  await modal.getByLabel('Nom', { exact: true }).fill('Autocar QA Express')
  await modal.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(offer).toContainText('Autocar QA Express')
  page.once('dialog', (dialog) => dialog.accept())
  await offer.getByRole('button', { name: 'Supprimer' }).click()
  await expect(offer).toHaveCount(0)
})
