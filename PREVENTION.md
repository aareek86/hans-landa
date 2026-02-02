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

## 4. Prevention for Developers

- **Audit Dependencies**: Ensure your third-party libraries aren't malicious.
- **Obfuscation**: Use ProGuard/R8, but realize this only slows down attackers;
  it doesn't stop them.
- **Static Analysis**: Use tools to scan for hardcoded API keys and suspicious
  background services.
