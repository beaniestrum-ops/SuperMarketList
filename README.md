# Grocery List

A shared grocery list that installs on the phone's home screen and syncs instantly between everyone in a household. Items sort themselves by type (dairy, meat, produce and so on), and a tap marks an item as in the cart. It works in Hebrew and English, including right-to-left layout.

There is no sign-in. Each household gets its own list with a private 10-character code, and anyone with the code can view and edit that list.

## How it's built

A static web app with no build step, using HTML, CSS, and JavaScript modules. Firebase Hosting serves it and Firestore stores the lists. `firestore.rules` controls access.

## Setup

`firebase-config.js` is not in this repository. Copy `firebase-config.example.js` to `firebase-config.js` and fill in the values from your Firebase project.

## Publish

```bash
firebase deploy --only hosting,firestore:rules
```

The intro videos and the page that renders them are in `promo/`. They are not published with the app.
