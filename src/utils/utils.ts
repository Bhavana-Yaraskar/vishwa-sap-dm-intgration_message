export async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries = 3
): Promise<Response> {
  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(`fetching ${url}`);
      const response = await fetch(url, options);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response;
    } catch (error) {
      console.error(`Attempt ${attempt} failed for ${url}:`, error);
      if (attempt === retries) {
        console.log("Pausing script for 1 minute due to repeated failures...");
        await delay(60000); // Pause for 1 minute
      } else {
        console.log(
          `Retrying in 1 minute... (Attempt ${attempt + 1} of ${retries})`
        );
        await delay(60000); // Pause for 1 minute before retrying
      }
    }
  }
  throw new Error(`All ${retries} attempts failed for ${url}`);
}

/**
 * Safe JSON write to file with proper error handling
 * @param filePath Path to write the file
 * @param data Data to write
 */
export async function writeJsonToFile(filePath: string, data: any): Promise<void> {
  try {
    await Bun.write(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`Failed to write to ${filePath}:`, error);
  }
}
