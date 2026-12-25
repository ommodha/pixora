import axios from "axios";

export async function listOneDrivePhotos(accessToken) {
  if (!accessToken) {
    return [];
  }

  const response = await axios.get(
    "https://graph.microsoft.com/v1.0/me/drive/root/children",
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  return (response.data?.value || []).filter((item) =>
    item.file?.mimeType?.startsWith("image/")
  );
}
