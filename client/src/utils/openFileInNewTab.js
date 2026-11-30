// Opens a private file in a new tab. A normal <a href> link can't: the browser would send no "Authorization" header,
// and the server only gives these files to an admin's token. So getFile() downloads it with axios (which adds the token)
// as a "blob" (the raw file), and the new tab shows a temporary local address for that blob.
// Throws when the download fails, so the page can show its own message.
export async function openFileInNewTab(getFile) {
  // The tab is opened right away, inside the click: browsers block tabs opened later (after await) as pop-ups
  const newTab = window.open('', '_blank')
  try {
    const file = await getFile()
    const fileUrl = URL.createObjectURL(file)
    if (newTab) newTab.location.href = fileUrl
    else window.location.href = fileUrl // pop-ups blocked: show it in this tab
    // Free the memory once the new tab had time to load it
    setTimeout(() => URL.revokeObjectURL(fileUrl), 60 * 1000)
  } catch (error) {
    newTab?.close()
    throw error
  }
}
