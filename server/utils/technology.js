export function getTechnology(ua) {
  let os = "Unknown";
  if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/CrOS/i.test(ua)) os = "ChromeOS";
  else if (/Macintosh/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  // Many browsers also include Chrome and Safari in their user agent.
  let browser = "Unknown";
  if (/Edg(e|A|iOS)?\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/SamsungBrowser\//i.test(ua)) browser = "Samsung Internet";
  else if (/Firefox\/|FxiOS\//i.test(ua)) browser = "Firefox";
  else if (/Chrome\/|CriOS\//i.test(ua)) browser = "Chrome";
  else if (/Safari\//i.test(ua)) browser = "Safari";

  let device = "Unknown";
  if (/iPad|Tablet/i.test(ua) || (os === "Android" && !/Mobile/i.test(ua))) {
    device = "Tablet";
  } else if (/Mobile|iPhone|iPod/i.test(ua)) {
    device = "Mobile";
  } else if (["Windows", "macOS", "Linux", "ChromeOS"].includes(os)) {
    device = "Desktop";
  }

  return { device, browser, os };
}
