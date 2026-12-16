# Sentinelle

> Savoir à tout moment quels appareils sont branchés sur le réseau de l'entreprise, et être prévenu dès qu'un inconnu arrive.

**Étude de concept** en sécurité réseau, conçue et prototypée par Mohamed Jirari, étudiant en réseaux et télécoms.

**[Voir la page et essayer la démo](https://mohjir25.github.io/sentinelle/)**

![Aperçu de la page Sentinelle](docs/apercu.png)

## Le problème

Dans un cabinet ou un petit commerce, le réseau a été installé une fois puis oublié. Personne ne sait vraiment ce qui y est branché.

- **Du jargon.** Les outils parlent d'adresses IP et de ports : le gérant n'y comprend rien.
- **Personne pour surveiller.** Pas d'informaticien sur place, ni de temps pour regarder.
- **Des intrus invisibles.** Un boîtier glissé sous un bureau peut rester des mois sans être vu.

## L'idée

Un petit boîtier qui écoute le réseau, tient la liste des appareils connus et prévient le gérant, en français courant, dès qu'un inconnu se connecte.

## Comment ça marcherait

Sentinelle reste passive : elle n'attaque rien et ne bloque rien d'elle-même. Elle observe, compare et prévient. C'est l'humain qui décide.

1. **Écouter.** Quand un appareil rejoint le réseau, il se signale pour obtenir une adresse. Sentinelle entend ces annonces, sans rien modifier.
2. **Reconnaître.** Le début de l'identifiant matériel révèle le fabricant : on sait si c'est une imprimante, un téléphone ou un mini-ordinateur.
3. **Comparer.** L'appareil est comparé à la liste de ceux que le gérant a déjà approuvés.
4. **Prévenir.** Si c'est un inconnu, une alerte claire arrive, avec deux boutons : l'approuver ou l'isoler.

- **Passive par principe.** Sentinelle n'envoie rien sur le réseau pour le scanner : elle écoute ce qui circule déjà. Aucun risque de perturber les machines.
- **Le fabricant, un indice.** Les premiers caractères d'un identifiant matériel sont attribués à un fabricant. C'est souvent assez pour deviner le type d'appareil.
- **L'humain décide.** L'isolement n'est jamais automatique : une fausse alerte ne doit pas couper l'imprimante de l'accueil.

## La démo

Branchez un appareil inconnu sur ce petit réseau de bureau, puis décidez quoi en faire.

![Démonstration interactive de Sentinelle](docs/demo.png)

*Réseau et appareils fictifs, inventés pour l’exemple.*

## Mon travail

J'ai conçu toute la chaîne : la capture passive, l'identification des appareils, la base d'inventaire, la mise en quarantaine et le tableau de bord.

### 1. Écouter sans émettre

Capture sur un port miroir (SPAN) du commutateur : les requêtes DHCP et ARP suffisent à voir chaque appareil arriver, sans envoyer un seul paquet sur le réseau.

### 2. Prendre l'empreinte

Les 24 premiers bits de l'adresse MAC (OUI) donnent le fabricant ; la liste d'options demandées en DHCP (option 55) et le nom d'hôte affinent le type d'appareil.

### 3. Gérer les MAC aléatoires

Les téléphones récents changent d'adresse MAC par réseau : je repère le bit « administré localement » pour les traiter à part et éviter les fausses alertes.

### 4. Tenir l'inventaire

SQLite : une ligne par appareil (MAC, IP observée, première et dernière apparition), un état connu, inconnu ou isolé, et un journal horodaté de chaque décision.

### 5. Isoler proprement

Isoler, c'est basculer le port de l'appareil dans un VLAN de quarantaine, toujours sur décision humaine : une fausse alerte ne coupe jamais l'imprimante de l'accueil.

## Compétences mobilisées

| Réseaux et télécoms | Développement | Conception |
|---|---|---|
| DHCP et ARP | Node.js | Alertes actionnables |
| Adresses MAC et OUI | SQLite | Tableau de bord |
| Port miroir (SPAN) | JavaScript | Vocabulaire du client |
| VLAN de quarantaine | SVG animé |  |
| Écoute passive |  |  |

## Décisions de conception

| Décision | Pourquoi | Option écartée |
|---|---|---|
| **Parler comme le gérant** | « Un mini-ordinateur inconnu est arrivé à 14:02 » plutôt que « nouvelle adresse MAC détectée ». | L'affichage des adresses IP et MAC en premier, gardées dans un volet « détails ». |
| **Décider en un clic** | Chaque alerte se termine par deux boutons. Une alerte sans action possible finit par être ignorée. | Un simple journal à consulter. |
| **Écouter sans toucher** | Une surveillance qui ne modifie rien est plus facile à accepter, et ne peut pas casser le réseau. | Un scan actif régulier de toutes les adresses. |
| **Rien ne quitte l'entreprise** | La liste des appareils est une information sensible : elle reste sur le boîtier, dans les murs. | Un tableau de bord hébergé en ligne. |

## Ce que j'en retiens

- Comment les appareils s'annoncent sur un réseau local.
- Qu'une information technique juste peut être inutile si elle est incompréhensible.
- Qu'il faut concevoir les alertes pour éviter la lassitude.

> Je comprends ce qui se passe dans les couches basses d'un réseau, et je sais l'expliquer simplement à la personne qui doit décider.

### Prochaines étapes

- **Reconnaître seul** : Classer automatiquement les appareils les plus courants.
- **Les invités** : Un mode « visite » pour le Wi-Fi des visiteurs.
- **Un regard expert** : Faire relire le prototype par un spécialiste de la sécurité.

## Contenu du dépôt

```
index.html          la page de présentation
assets/demo.js      la démonstration interactive (JavaScript natif, sans bibliothèque)
assets/*.css        les styles
assets/effets.js    les animations de la page (désactivées si « réduire les animations » est actif)
assets/gadgets.js   la palette de commandes (Ctrl K) et le thème jour ou nuit
docs/               les captures de ce README
```

Aucune dépendance, aucun outil de build, aucune ressource externe : la page fonctionne hors ligne. Pour la lancer en local, ouvrez `index.html` dans un navigateur, ou servez le dossier :

```
npx serve .
```

## Les autres études

- [Quai](https://github.com/mohjir25/quai)
- [Racines](https://github.com/mohjir25/racines)
- [Scellé](https://github.com/mohjir25/scelle)
