# Temps civil, fuseaux IANA et DST

## Version 1.5.11

Le thème natal distingue explicitement :

1. **heure civile saisie** : date et heure affichées sur l'horloge locale du lieu de naissance ;
2. **fuseau IANA** : par exemple `Africa/Abidjan`, `Europe/Paris` ou `America/New_York` ;
3. **décalage UTC à la date exacte** : valeur calculée pour cette naissance ;
4. **instant UTC** transmis au moteur astronomique ;
5. **coordonnées géographiques** : latitude, longitude et altitude, indépendantes du fuseau.

## Règles historiques et heure d'été

`timezone.js` utilise `Intl.DateTimeFormat` avec le fuseau IANA à la date concernée. Les règles historiques et DST disponibles dans l'environnement JavaScript sont donc utilisées, sans décalage fixe inventé.

## Transitions DST

Une heure civile peut être **inexistante** lors du passage à l'heure d'été ou **ambiguë** lors du retour à l'heure standard. Le convertisseur ne prétend pas choisir silencieusement entre plusieurs instants : ces cas sont signalés pour validation manuelle.

La conversion normale effectue une vérification aller-retour : heure civile → candidat UTC → heure civile. Si le résultat ne correspond pas exactement à la saisie, la conversion est refusée.

## Astronomie

Le profil astronomique corrigé transmet au moteur un instant UTC. Les longitudes natales sont géocentriques dans l'écliptique vrai de la date (ECT), conformément à la séparation entre calcul astronomique et interprétation astrologique.

## Validation

Les tests couvrent :

- Côte d'Ivoire sans DST ;
- New York en hiver et en été ;
- Paris en hiver et en été ;
- un cas historique de New York ;
- présence du calcul IANA centralisé ;
- validation de l'architecture des longitudes géocentriques ECT ;
- synchronisation du module lunaire avec les coordonnées actuelles du profil.

Les interprétations astrologiques restent traditionnelles/symboliques et non scientifiques.


## Audit des transitions DST — 28 novembre 2026

Le runtime `timezone.js` a été exécuté en test isolé (Node/Intl) pour vérifier les heures civiles ambiguës ou inexistantes, et non uniquement la présence du code :

- New York, 10 mars 2024 : 01:59 résout à 06:59 UTC, 02:00 et 02:30 sont rejetées comme inexistantes, 03:00 résout à 07:00 UTC.
- New York, 3 novembre 2024 : 01:00 et 01:30 sont rejetées comme ambiguës; 02:00 résout à 07:00 UTC.
- Paris : 02:30 le 31 mars 2024 est rejetée (heure inexistante); 02:30 le 27 octobre 2024 est rejetée (heure ambiguë).
- Abidjan : 12:00 reste 12:00 UTC, sans DST.
- Katmandou : 12:00 résout à 06:15 UTC, ce qui vérifie les décalages de 15 minutes.

Le test exécute réellement `timezone.js` dans un environnement Node isolé via `vm` et vérifie les résultats/erreurs du parseur. Il est inclus dans `npm run validate` par le script `validate_timezone_birth.mjs` existant. Le code runtime n'a pas été modifié : l'audit a confirmé que ces transitions sont correctement rejetées/converties. Les limites restantes sont la dépendance à la base IANA disponible dans le runtime du navigateur et les cas historiques/politiques non explicitement couverts par ces fixtures.
