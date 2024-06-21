import { Builder, By, until } from 'selenium-webdriver';

(async function openLocalhost() {
  // Initialize the Firefox driver
  let driver = await new Builder().forBrowser('firefox').build();

  try {
    // Open the localhost page
    await driver.get('http://localhost:5173');

    // Wait until the page is loaded completely
    await driver.wait(until.elementLocated(By.tagName('body')), 10000);

    // Locate the lobby ID input field and enter a lobby ID
    await driver.findElement(By.id('createLobbyIdInput')).sendKeys('lobby1');

    // Locate and click the "Create Lobby" button
    await driver.findElement(By.id('createLobbyButton')).click();

    // Wait until the element with the id 'roomId' is visible
    await driver.wait(until.elementLocated(By.id('roomId')), 10000);

    console.log('Lobby created successfully');
  } finally {
    // Quit the driver
    await driver.quit();
  }
})();