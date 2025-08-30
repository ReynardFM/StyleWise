const puppeteer = require('puppeteer');

describe('StyleWise App', () => {
  let browser;
  let page;

  beforeAll(async () => {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
      ignoreHTTPSErrors: true
    });
    page = await browser.newPage();
    // Set viewport size for consistent testing
    await page.setViewport({ width: 1280, height: 800 });
  });

  afterAll(async () => {
    await browser.close();
  });

  it('should display the landing page correctly', async () => {
    await page.goto('http://localhost:3001');
    await page.waitForSelector('nav', { visible: true });
    
    // Wait for the page to load
    await page.waitForSelector('nav');
    
    // Check app name in nav
    const appName = await page.$eval('h1', el => el.textContent);
    expect(appName).toBe('StyleWise');
    
    // Check main heading
    const heading = await page.$eval('h2', el => el.textContent);
    expect(heading).toBe('Your AI Wardrobe Assistant');
    
    // Check if Sign In button exists with exact text
    const signInButton = await page.$eval('button', el => el.textContent.trim());
    expect(signInButton).toBe('Sign In / Sign Up');
  });

  it('should open authentication modal', async () => {
    await page.goto('http://localhost:3001');
    await page.waitForSelector('nav', { visible: true });
    
    // Click the sign in button
    const signInButton = await page.$('button.text-purple-600');
    await signInButton.click();
    
    // Check if modal appears with email input
    const emailInput = await page.$('input[type="email"]');
    expect(emailInput).toBeTruthy();
  });

  it('should show password fields after email entry', async () => {
    await page.goto('http://localhost:3001');
    await page.waitForSelector('nav', { visible: true });
    
    // Open auth modal
    const signInButton = await page.$('button.text-purple-600');
    await signInButton.click();
    
    // Type email
    await page.type('input[type="email"]', 'test@example.com');
    
    // Check if password field appears
    const passwordInput = await page.$('input[type="password"]');
    expect(passwordInput).toBeTruthy();
  });

  it('should validate form inputs', async () => {
    await page.goto('http://localhost:3001');
    await page.waitForSelector('nav', { visible: true });
    
    // Open auth modal
    const signInButton = await page.$('button.text-purple-600');
    await signInButton.click();
    
    // Submit without email
    await page.click('button[type="submit"]');
    
    // Check for error message
    const errorMessage = await page.$eval('div[class*="text-red-700"]', el => el.textContent);
    expect(errorMessage).toContain('Please fill in all fields');
  });

  it('should handle password mismatch in signup', async () => {
    await page.goto('http://localhost:3001');
    await page.waitForSelector('nav', { visible: true });
    
    // Open auth modal
    const signInButton = await page.$('button.text-purple-600');
    await signInButton.click();
    
    // Type email
    await page.type('input[type="email"]', 'test@example.com');
    
    // Switch to sign up mode by clicking "Don't have an account? Sign up"
    await page.waitForSelector('button.text-gray-600');
    const buttons = await page.$$('button.text-gray-600');
    for (const button of buttons) {
      const text = await page.evaluate(el => el.textContent, button);
      if (text.includes("Don't have an account?")) {
        await button.click();
        break;
      }
    }

    // Fill in mismatched passwords
    await page.waitForSelector('input#password');
    await page.type('input#password', 'password123');
    await page.waitForSelector('input#confirmPassword');
    await page.type('input#confirmPassword', 'password456');
    
    // Submit form
    await page.click('button[type="submit"]');
    
    // Check for error message
    const errorMessage = await page.$eval('div[class*="text-red-700"]', el => el.textContent);
    expect(errorMessage).toContain('Passwords do not match');
  });

  it('should show forgot password button in sign-in mode', async () => {
    await page.goto('http://localhost:3001');
    await page.waitForSelector('nav', { visible: true });
    
    // Open auth modal
    const signInButton = await page.$('button.text-purple-600');
    await signInButton.click();
    
    // Type email to reveal password field
    await page.type('input[type="email"]', 'test@example.com');
    
    // Check if forgot password button appears
    const forgotPasswordButton = await page.$('button.text-gray-600');
    const buttonText = await page.$eval('button.text-gray-600', el => el.textContent.trim());
    expect(forgotPasswordButton).toBeTruthy();
    expect(buttonText).toBe('Forgot your password?');
  });

  it('should have proper styling on form inputs', async () => {
    await page.goto('http://localhost:3001');
    await page.waitForSelector('nav', { visible: true });
    
    // Open auth modal
    const signInButton = await page.$('button.text-purple-600');
    await signInButton.click();
    
    // Check email input styling
    const emailInputStyles = await page.$eval('input[type="email"]', el => {
      const styles = window.getComputedStyle(el);
      return {
        border: styles.border,
        borderRadius: styles.borderRadius,
        padding: styles.padding
      };
    });
    
    expect(emailInputStyles.borderRadius).toBe('6px'); // rounded-md
    expect(emailInputStyles.padding).toBe('8px 12px'); // px-3 py-2
  });
});
