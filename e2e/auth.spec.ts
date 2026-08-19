import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('login page renders correctly', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByText('Entrar no FinBank')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Senha')).toBeVisible();
  });

  test('register page renders correctly', async ({ page }) => {
    await page.goto('/register');
    await expect(page.getByText('Criar conta')).toBeVisible();
    await expect(page.getByLabel('Nome completo')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Senha')).toBeVisible();
  });

  test('login page links to register', async ({ page }) => {
    await page.goto('/login');
    const registerLink = page.getByRole('link', { name: 'Cadastre-se' });
    await expect(registerLink).toBeVisible();
  });

  test('register page links to login', async ({ page }) => {
    await page.goto('/register');
    const loginLink = page.getByRole('link', { name: 'Entrar' });
    await expect(loginLink).toBeVisible();
  });
});
