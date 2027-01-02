# Dashboard

The [dashboard](../dashboard/) shows the cows on a map and edits the fence and settings. It has no build step.

## Try the demo

Browsers do not load the dashboard from a file, so start a small web server from the repository folder, with Python 3 installed:

```sh
python -m http.server 8000 --directory dashboard
```

Open <http://localhost:8000/?demo>. The demo uses example cows and does not need Firebase. Changes are lost when the page is reloaded, and the example cows ignore changes to the fence.

## Connect it to Firebase

1. In the Firebase console, open **Authentication > Sign-in method** and enable **Email/Password**.
2. Under **Authentication > Users**, add an account for yourself.
3. Under **Realtime Database > Rules**, use rules such as [database.rules.json](database.rules.json), which stop collars from changing the fence.
4. Under **Project settings > Your apps**, add a web app.
5. Copy `dashboard/config.example.js` to `dashboard/config.js` and enter the values of the web app.
6. Open <http://localhost:8000> and sign in.

The values in `config.js` are visible to anyone who can open the page, and they are enough to create an account. The sample rules let any account with an email change the fence, so limit that to yourself: copy your **User UID** from **Authentication > Users**, and in the rules for `zones` and `settings` replace the `.write` value with:

```json
"auth != null && auth.uid == 'YOUR_USER_UID'"
```

Do not switch off account creation in the Firebase console. The collars create anonymous accounts, so they would be locked out too.

## Publish it

With the [Firebase CLI](https://firebase.google.com/docs/cli) installed, run this from the repository folder:

```sh
firebase login
firebase deploy --only hosting --project PROJECT_ID
```

## Good to know

* A collar is shown as offline after a minute without data.
* Battery stays at 85% unless battery measurement is fitted. See [Firmware Settings](firmware-settings.md).
* Notifications and sounds work only while the page is open. Do not rely on them as the only warning.
* The map comes from OpenStreetMap and needs an internet connection.
