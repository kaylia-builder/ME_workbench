# iOS and Android preview

ME Workbench now has Capacitor 8 projects for both platforms. The React UI and five languages are shared with the browser app. This is a connected companion app: Node/Fastify and the workspace file run on a server, not inside the phone.

## Current scope

- Bundled web assets, first-launch server connection, HTTPS-only API requests, access-token protection, disconnect and reconnect.
- Query, save, rerun and report screens reuse the existing application. Wallet signing and transactions are still unimplemented.
- Native clipboard and JSON export via the system share sheet. File/ABI import uses the existing file picker and paste fields; device acceptance is still required.
- Only the server address is remembered. The access token stays in memory; restart or disconnect requires entering it again. There is no bundled secret or private key.
- All devices using one server/token share that server's single workspace, including write/delete access. This is a private team preview, not a multi-user hosted service or read-only viewer.

No public backend has been deployed. Installing the app alone does not make queries or saved tests work. Keep using `npm run dev` for the local browser preview until a reachable workspace is available.

## Build and open

Node 22+ is required. Install dependencies from the repository root:

```sh
npm ci
npm run mobile:sync
```

`mobile:sync` builds the frontend and copies it into **both** existing native projects. Run it after web changes; neither project loads a remote development website.

### iPhone / iPad

Use macOS with Xcode 26+. The project uses Swift Package Manager; CocoaPods is not required.

```sh
npm run mobile:ios
```

Choose a simulator in Xcode and Run. For a real iPhone, select your signing team in Signing & Capabilities, connect the device, and Run. The provisional bundle identifier is `dev.kaylia.meworkbench`; change it before release if needed.

To compile an unsigned simulator app:

```sh
npm run mobile:ios:sim
```

Output: `build/ios/Build/Products/Debug-iphonesimulator/App.app`. This is **not** an installable iPhone IPA or a TestFlight release.

### Android

Use Android Studio 2025.2.1+ with Java 21 and Android SDK platform 36 / build tools 36.0.0. Configure `ANDROID_HOME` or the ignored `android/local.properties` to point to the SDK.

```sh
npm run mobile:android
# Or generate a debug APK:
npm run mobile:android:apk
```

Output: `android/app/build/outputs/apk/debug/app-debug.apk`. No release signing key is included. On Windows, run `gradlew.bat assembleDebug` inside `android` after syncing.

The manual GitHub Actions workflow **Android preview APK** can build and upload a debug APK once this work is pushed. It contains no server credentials and does not publish to Google Play. It has not been run yet.

## Connect to a private workspace

The app uses native HTTPS requests, so it does not need wildcard CORS. The existing browser-origin checks stay in place.

On the server, generate a random URL-safe token and set `WORKBENCH_API_TOKEN` in the server environment. Use at least 32 random bytes; for example, `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`. Treat it as full access to this workspace; never put it into `VITE_*` variables, Git, screenshots or build artifacts.

Start the API with `npm start`. Defaults remain `127.0.0.1:3001`. Put it behind a trusted HTTPS reverse proxy with a valid certificate. The proxy must preserve the `Authorization` header and pass `/api/*` through unchanged. Ensure its access logs do not capture that header. If a container requires `WORKBENCH_HOST=0.0.0.0`, the server refuses to start without a valid token. That setting does not add TLS: only expose the HTTPS proxy to phones.

In the app, enter the HTTPS server base URL (without `/api`) and the server's access token. A path prefix is supported if your proxy preserves it appropriately. The app verifies `/api/health` before opening the workspace. Redirects are disabled so the token is not forwarded to another destination.

Use one server process and durable private storage for `.data/workspace.json`. The JSON store is not suitable for multiple worker processes or separate users. The token protects **all** routes, including health, reads and writes. A token-protected server is currently intended for the native apps; the normal browser demo remains local and unauthenticated.

`127.0.0.1` on a real phone is the phone itself. The desktop's local development address cannot be used there. Cleartext HTTP and invalid-certificate exceptions have not been added.

## Acceptance checklist

1. Launch on a real iPhone and Android device. Verify safe areas, landscape, keyboard and language persistence.
2. Connect to the deployed private HTTPS server. Reject a wrong token and recover with the correct one.
3. Run an actual ME query, save it, rerun it, then inspect the report on the other device using the same workspace.
4. Import ABI/JSON from the device file picker and by paste; export a test to Files / a receiving app and verify Unicode and JSON references survive.
5. Verify native copy, share cancellation, Android Back, background/resume and unreachable-server recovery.
6. Disconnect, restart, and confirm the token must be entered again.

## Validation — December 4, 2026

- Frontend build/typecheck and 35 unit/API tests passed. New tests cover endpoint validation, native transport, token enforcement and native clipboard/share calls using mocks.
- iOS simulator compilation succeeded with Xcode 27.2, including the three native plugins. This does not establish real-device signing or end-to-end remote connectivity.
- The built iOS preview was installed and launched successfully in the existing iPhone simulator. Computer-use access to its window was unavailable, so the native startup screen was not visually verified.
- Browser regression tests include stubbed iOS/Android bridges backed by the local test API. They are not native device tests or successful live ME contract calls.
- All 17 browser tests passed; the two opt-in live ME network checks were skipped.
- This Mac has no configured Java runtime or Android SDK; Android APK compilation has not been validated here.
- Public hosting, real-phone acceptance, custom app icon/splash, final privacy declarations and store distribution remain pending. The app includes the Filesystem plugin's required file-timestamp reason manifest, not a completed store submission.

References: [Capacitor installation](https://capacitorjs.com/docs/v8/getting-started), [environment setup](https://capacitorjs.com/docs/v8/getting-started/environment-setup), [native HTTP](https://capacitorjs.com/docs/v8/apis/http), [Filesystem privacy manifest](https://capacitorjs.com/docs/v8/apis/filesystem).
