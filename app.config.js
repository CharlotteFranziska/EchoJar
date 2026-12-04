/**
 * Ergänzt app.json um Einstellungen, die erst beim Bauen feststehen.
 *
 * GitHub Pages liefert die Web-Version unter /<Repository-Name>/ aus. Den
 * Pfad setzt der Deploy-Workflow über PAGES_BASE_URL; lokal bleibt er leer.
 */
module.exports = ({ config }) => {
  const baseUrl = process.env.PAGES_BASE_URL;
  if (!baseUrl) return config;
  return { ...config, experiments: { ...config.experiments, baseUrl } };
};
