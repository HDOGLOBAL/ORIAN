export async function uploadImageFile(imageFile) {
  const body = new FormData();
  body.append("image", imageFile);

  const response = await fetch("/api/uploads", {
    method: "POST",
    body,
  });
  const responseText = await response.text();
  let data = {};

  try {
    data = JSON.parse(responseText);
  } catch {
    data = {};
  }

  if (!response.ok || !data.url) {
    throw new Error(data.error || `Image upload failed (HTTP ${response.status}).`);
  }

  return data.url;
}
