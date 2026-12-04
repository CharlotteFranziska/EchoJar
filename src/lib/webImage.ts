/** Längste Kante gespeicherter Web-Bilder – reicht für Kugel und Detailansicht. */
const MAX_EDGE = 900;
const JPEG_QUALITY = 0.82;

/**
 * Im Browser liefert die Bildauswahl nur eine `blob:`-Adresse, die beim
 * Neuladen der Seite ungültig wird. Hier wird das Bild verkleinert und als
 * Data-URL zurückgegeben, damit es zusammen mit der Erinnerung gespeichert
 * werden kann. Der Browser-Speicher fasst nur wenige Megabyte – daher die
 * Verkleinerung.
 */
export async function toStorableWebImage(uri: string): Promise<string> {
  const image = await loadImage(uri);
  const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height));

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}

function loadImage(uri: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = uri;
  });
}
