/* Validation stricte des données d'entrée du thème natal. */
(() => {
  const api = {
    parseCoordinate(raw, label, min, max) {
      const value = String(raw ?? "").trim();
      if (value === "") throw new Error(`${label} obligatoire : renseignez un lieu de naissance.`);
      const number = Number(value);
      if (!Number.isFinite(number) || number < min || number > max) {
        throw new Error(`${label} invalide : valeur attendue entre ${min} et ${max}.`);
      }
      return number;
    },
    parseCoordinates(latitude, longitude) {
      return {
        lat: this.parseCoordinate(latitude, "Latitude", -90, 90),
        lon: this.parseCoordinate(longitude, "Longitude", -180, 180)
      };
    },
    parseUtcOffset(raw) {
      const value = String(raw ?? "").trim();
      if (value === "") throw new Error("Décalage UTC obligatoire en minutes (ou sélectionnez un fuseau IANA).");
      const number = Number(value);
      if (!Number.isInteger(number) || number < -840 || number > 840) {
        throw new Error("Décalage UTC invalide : entier compris entre -840 et +840 minutes attendu.");
      }
      return number;
    },
    validateLocalDateTime(raw) {
      const value = String(raw ?? "").trim();
      const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
      if (!match) throw new Error("Date et heure de naissance obligatoires ou invalides.");
      const [year, month, day, hour, minute] = match.slice(1).map(Number);
      if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) {
        throw new Error("Date et heure de naissance invalides.");
      }
      const check = new Date(0);
      check.setUTCFullYear(year, month - 1, day);
      check.setUTCHours(hour, minute, 0, 0);
      if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 ||
          check.getUTCDate() !== day || check.getUTCHours() !== hour || check.getUTCMinutes() !== minute) {
        throw new Error("Date de naissance invalide : jour inexistant dans ce mois.");
      }
      return value;
    }
  };
  globalThis.Z28NatalInput = api;
})();
