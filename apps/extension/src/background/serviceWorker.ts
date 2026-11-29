import { getStoredToken, getApiUrl } from '../storage';

const CONTEXT_MENU_ID = 'coursecue-capture-selection';
const ALARM_NAME = 'coursecue-reminders-alarm';

// Initialize context menu on install or extension launch
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: CONTEXT_MENU_ID,
    title: 'Capture with CourseCue',
    contexts: ['selection']
  });

  // Setup periodic reminder check alarm (every 30 mins)
  chrome.alarms.create(ALARM_NAME, {
    periodInMinutes: 30
  });
});

// Handle Context Menu Clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== CONTEXT_MENU_ID) return;

  const selectedText = info.selectionText;
  if (!selectedText || !selectedText.trim()) return;

  const token = await getStoredToken();
  const apiUrl = await getApiUrl();

  if (!token) {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'assets/icon-128.png',
      title: 'CourseCue Not Connected',
      message: 'Please click the CourseCue extension icon and enter your pairing token from Settings.'
    });
    return;
  }

  try {
    const res = await fetch(`${apiUrl}/api/extension/capture`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        text: selectedText.trim(),
        sourceUrl: info.pageUrl || tab?.url || '',
        sourcePageTitle: tab?.title || '',
        captureTimestamp: new Date().toISOString()
      })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Failed to capture deadline');
    }

    // Open review URL in a foreground tab
    if (data.reviewUrl) {
      chrome.tabs.create({ url: data.reviewUrl });
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'assets/icon-128.png',
      title: 'CourseCue Capture Failed',
      message: `Could not process announcement: ${msg}. Your selected text was not lost.`
    });
  }
});

// Handle Periodic Alarms for Reminders
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== ALARM_NAME) return;

  const token = await getStoredToken();
  const apiUrl = await getApiUrl();
  if (!token) return;

  try {
    const res = await fetch(`${apiUrl}/api/extension/upcoming`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (res.ok) {
      const data = await res.json();
      const upcoming = data.upcoming || [];

      // Check if any deadline is due soon
      for (const item of upcoming) {
        if (item.badgeVariant === 'due-soon' || item.relativeText.includes('today')) {
          chrome.notifications.create(`coursecue-due-${item.id}`, {
            type: 'basic',
            iconUrl: 'assets/icon-128.png',
            title: `Deadline Approaching: ${item.courseCode}`,
            message: `"${item.title}" is ${item.relativeText} (${item.formattedDue}).`
          });
          break; // Avoid spamming multiple notifications at once
        }
      }
    }
  } catch (err) {
    console.error('Failed to check upcoming deadlines for reminders:', err);
  }
});
