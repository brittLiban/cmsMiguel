import { expect, test } from "@playwright/test";

test.describe.configure({ mode: "serial" });

test("admin can create and publish a book, customer can buy it with the stub provider", async ({
  browser,
  page,
}) => {
  const baseURL = process.env.PLAYWRIGHT_BASE_URL || "http://localhost:8080";
  const title = `Playwright Book ${Date.now()}`;
  const customerEmail = `customer-${Date.now()}@example.com`;
  const password = "super-secret-password";

  await page.goto("/login");
  await page.getByPlaceholder("Email").fill("admin@example.com");
  await page.getByPlaceholder("Password").fill("change-me-now");
  await page.getByRole("button", { name: "Log In" }).click();
  await expect(page.getByText("login successful")).toBeVisible();

  await page.goto("/admin/books");
  await expect(page.getByRole("heading", { name: "Books" })).toBeVisible();

  const createResponse = await page.request.post("/api/admin/books", {
    data: {
      title,
      description: "End-to-end created book.",
      shortDescription: "E2E",
      bookType: "DIGITAL",
      priceCents: 1999,
      trackInventory: false,
      allowBackorder: false,
    },
  });
  expect(createResponse.ok()).toBeTruthy();
  const createdBook = (await createResponse.json()) as { item: { id: string } };

  const publishResponse = await page.request.post(`/api/admin/books/${createdBook.item.id}/publish`, {
    data: {
      isPublished: true,
    },
  });
  expect(publishResponse.ok()).toBeTruthy();

  const customerContext = await browser.newContext({ baseURL });
  const customerPage = await customerContext.newPage();

  await customerPage.goto("/register");
  await customerPage.getByPlaceholder("First name").fill("Casey");
  await customerPage.getByPlaceholder("Last name").fill("Reader");
  await customerPage.getByPlaceholder("Email").fill(customerEmail);
  await customerPage.getByPlaceholder("Password").fill(password);
  await customerPage.getByRole("button", { name: "Create account" }).click();
  await expect(customerPage.getByText("register successful")).toBeVisible();

  await customerPage.goto("/catalog");
  const catalogCard = customerPage.locator("article").filter({ hasText: title }).first();
  await expect(catalogCard).toBeVisible();
  await catalogCard.getByRole("button", { name: "Add to cart" }).click();
  await expect(catalogCard.getByText("Added to cart")).toBeVisible();

  await customerPage.goto("/checkout");
  await customerPage.getByRole("button", { name: "Complete checkout" }).click();
  await expect(customerPage.getByText(/Order created:/)).toBeVisible();

  await customerPage.goto("/account/orders");
  await expect(customerPage.getByText(title)).toBeVisible();

  await customerContext.close();
});
