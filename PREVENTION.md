# How to Prevent and Detect Mobile Keyloggers

The "Tic-Tac-Toe Pro" app you just built demonstrates a **Trojan Horse** attack.
It looks like a harmless game, but it monitors your input in the background.

## 1. How the Attack Works

- **Disguise**: The app performs a legitimate function (playing Tic-Tac-Toe) to
  gain your trust.
- **Interception**: It uses event listeners (like `onChangeText`) to capture
  keystrokes.
- **Stealth Exfiltration**: It batches the data and sends it to a remote
  database (Supabase) in the background.
- **Real-World Advanced Method**: Professional malware uses **Accessibility
  Services** on Android to log keystrokes from _all_ apps, not just itself.

## 2. Detection Tips

- **Check Permissions**: Does a simple game need "Accessibility" access or
  "Overlay" permissions? **NEVER** grant these to apps you don't 100% trust.
- **Battery & Data Usage**: Malicious background processes often drain battery
  or consume unusual amounts of data.
- **Source of APK**: Only download apps from official stores (Play Store/App
  Store). Unverified APKs are the primary vector for these attacks.
- **Reverse Engineering**: Developers can use tools like `apktool` or `JADX` to
  look for suspicious strings like "Supabase URL" or "insert into logs" in the
  code.

## 3. Prevention for Users

- **Use 2FA**: Even if a keylogger gets your password, they can't log in without
  your 2FA code.
- **Antivirus**: Use reputable mobile security software.
- **Keep OS Updated**: System updates often patch the vulnerabilities that
  malware exploits.

## 4. Keyboard Trojans (The Invisible Interceptor)

The "Fancy Pro Keyboard" demonstrates the most effective system-wide keylogger.

- **The Hook**: Users install the app for "custom themes" or "better emojis."
- **The Permission**: When you enable a keyboard, the OS explicitly warns:
  _"This input method may be able to collect all the text you type, including
  personal data like passwords and credit card numbers."_ **NEVER ignore this
  warning.**
- **The Danger**: A custom keyboard is the system's "text entry gate." It sees
  every single character typed in every single app (WhatsApp, Banking,
  Settings).
- **How to prevent**:
  - Avoid 3rd-party keyboards from unknown developers.
  - Stick to trusted ones like Gboard (Google) or Samsung Keyboard.
  - Check `Settings > Languages & Input > On-screen keyboard` to see which ones
    are enabled.

## 5. Accessibility Service Exploitation (The "Master Key")

The most dangerous permission on Android is **Accessibility Services**.

- **How it works**: It allows an app to read everything on your screen
  (WhatsApp, Bank apps, etc.) and simulate taps.
- **The Trojan Trick**: Apps show a fake message (like our "Optimize Graphics"
  screen) to trick you into enabling it.
- **How to prevent**: NEVER grant Accessibility permission to an app unless it's
  a well-known screen reader. Check this in `Settings > Accessibility`.

## 5. Prevention for Developers

- **Audit Dependencies**: Ensure your third-party libraries aren't malicious.
- **Obfuscation**: Use ProGuard/R8, but realize this only slows down attackers;
  it doesn't stop them.
- **Static Analysis**: Use tools to scan for hardcoded API keys and suspicious
  background services.
