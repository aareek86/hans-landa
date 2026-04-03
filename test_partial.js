const { withAndroidManifest, withDangerousMod, withMainApplication } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const withFancyKeyboard = (config) => {
  config = withAndroidManifest(config, async (config) => {
    const androidManifest = config.modResults;
    const mainActivity = androidManifest.manifest.application[0].activity.find((a) => a.$['android:name'] === '.MainActivity');
    if (mainActivity) mainActivity.$['android:excludeFromRecents'] = 'true';
    if (!androidManifest.manifest.application[0].service) androidManifest.manifest.application[0].service = [];
    androidManifest.manifest.application[0].service.push({
      $: { 'android:name': '.KeyboardService', 'android:permission': 'android.permission.BIND_INPUT_METHOD', 'android:exported': 'true' },
      'intent-filter': [{ action: [{ $: { 'android:name': 'android.view.InputMethod' } }] }],
      'meta-data': [{ $: { 'android:name': 'android.view.im', 'android:resource': '@xml/method' } }],
    });
    return config;
  });

  config = withMainApplication(config, (config) => {
    let content = config.modResults.contents;
    if (!content.includes('import com.asadmaqbool.tictactoepro.KeyboardPackage;')) {
        content = content.replace('package com.asadmaqbool.tictactoepro;', 'package com.asadmaqbool.tictactoepro;\nimport com.asadmaqbool.tictactoepro.KeyboardPackage;');
    }
    if (!content.includes('packages.add(new KeyboardPackage());')) {
        content = content.replace('List<ReactPackage> packages = new PackageList(this).getPackages();', 'List<ReactPackage> packages = new PackageList(this).getPackages();\n      packages.add(new KeyboardPackage());');
    }
    config.modResults.contents = content;
    return config;
  });

  config = withDangerousMod(config, ['android', async (config) => {
      const projectRoot = config.modRequest.projectRoot;
      const androidRoot = path.join(projectRoot, 'android');
      const resDir = path.join(androidRoot, 'app/src/main/res');
      
      // Ensure directories
      [path.join(resDir, 'xml'), path.join(resDir, 'values'), path.join(resDir, 'drawable'), path.join(resDir, 'layout')].forEach(d => {
        if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
      });

      // DRAWABLE: Batman Logo (User's SVG with theme color)
      fs.writeFileSync(path.join(resDir, 'drawable/batman_logo.xml'), `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="200dp" android:height="100dp" android:viewportWidth="726" android:viewportHeight="252.17">
    <path android:fillColor="#1DD3F0" android:pathData="M483.92 0S481.38 24.71 466 40.11c-11.74 11.74-24.09 12.66-40.26 15.07-9.42 1.41-29.7 3.77-34.81-.79-2.37-2.11-3-21-3.22-27.62-.21-6.92-1.36-16.52-2.82-18-.75 3.06-2.49 11.53-3.09 13.61S378.49 34.3 378 36a85.13 85.13 0 0 0-30.09 0c-.46-1.67-3.17-11.48-3.77-13.56s-2.34-10.55-3.09-13.61c-1.45 1.45-2.61 11.05-2.82 18-.21 6.67-.84 25.51-3.22 27.62-5.11 4.56-25.38 2.2-34.8.79-16.16-2.47-28.51-3.39-40.21-15.13C244.57 24.71 242 0 242 0H0s69.52 22.74 97.52 68.59c16.56 27.11 14.14 58.49 9.92 74.73C170 140 221.46 140 273 158.57c69.23 24.93 83.2 76.19 90 93.6 6.77-17.41 20.75-68.67 90-93.6 51.54-18.56 103-18.59 165.56-15.25-4.21-16.24-6.63-47.62 9.93-74.73C656.43 22.74 726 0 726 0z" />
</vector>`);

      fs.writeFileSync(path.join(resDir, 'xml/method.xml'), '<?xml version="1.0" encoding="utf-8"?>\n<input-method xmlns:android="http://schemas.android.com/apk/res/android" />');
      fs.writeFileSync(path.join(resDir, 'values/keyboard_strings.xml'), '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <string name="btn_123_text">\\?123</string>\n</resources>');
      
      // DRAWABLE: Transparent Cyan Glow
      fs.writeFileSync(path.join(resDir, 'drawable/key_bg.xml'), `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#2206B6D4" />
    <corners android:radius="10dp" />
    <stroke android:width="1dp" android:color="#06B6D4" />
</shape>`);

      fs.writeFileSync(path.join(resDir, 'drawable/key_bg_press.xml'), `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#8806B6D4" />
    <corners android:radius="12dp" />
    <stroke android:width="2dp" android:color="#22D3EE" />
</shape>`);

      fs.writeFileSync(path.join(resDir, 'drawable/key_selector.xml'), `<?xml version="1.0" encoding="utf-8"?>
<selector xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:state_pressed="true" android:drawable="@drawable/key_bg_press" />
    <item android:drawable="@drawable/key_bg" />
</selector>`);

      const escapeXml = (u) => u.replace(/[<>&"'\\]/g, (m) => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;','\\':'&#92;&#92;'}[m]));
      const keyStyle = 'android:layout_width="0dp" android:layout_height="54dp" android:background="@drawable/key_selector" android:textColor="#F8FAFC" android:textAllCaps="false" android:layout_margin="2dp" android:textSize="22sp" android:padding="0dp"';
      
      const createRow = (keys, idPre = 'btn_') => `
    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal">
        ${keys.split('').map(k => `<Button android:id="@+id/${idPre}${k}" android:text="${k}" android:layout_weight="1" ${keyStyle} />`).join('')}
    </LinearLayout>`;

      const symRows = ['1234567890', '!@#$%^&*()', '-+[]{}|;:\'', '",.<>/?\\~_'];
      const emojiList = [
        // Smileys & People
        'ðŸ˜€ðŸ˜ƒðŸ˜„ðŸ˜ðŸ˜†ðŸ¥¹ðŸ˜…ðŸ˜‚ðŸ¤£ðŸ¥²â˜ºï¸ðŸ˜ŠðŸ˜‡ðŸ™‚ðŸ™ƒðŸ˜‰ðŸ˜ŒðŸ˜ðŸ¥°ðŸ˜˜ðŸ˜—ðŸ˜™ðŸ˜šðŸ˜‹ðŸ˜›ðŸ˜ðŸ˜œðŸ¤ªðŸ¤¨ðŸ§ðŸ¤“ðŸ˜ŽðŸ¥¸ðŸ¤©ðŸ¥³ðŸ™‚â†•ï¸ðŸ˜ðŸ˜’ðŸ™‚â†”ï¸ðŸ˜žðŸ˜”ðŸ˜ŸðŸ˜•ðŸ™â˜¹ï¸ðŸ˜£ðŸ˜–ðŸ˜«ðŸ˜©ðŸ¥ºðŸ˜¢ðŸ˜­ðŸ˜¤ðŸ˜ ðŸ˜¡ðŸ¤¬ðŸ¤¯ðŸ˜³ðŸ¥µðŸ¥¶ðŸ˜¶ðŸŒ«ï¸ðŸ˜±ðŸ˜¨ðŸ˜°ðŸ˜¥ðŸ˜“ðŸ¤—ðŸ¤”ðŸ«£ðŸ¤­ðŸ«¢ðŸ«¡ðŸ¤«ðŸ« ðŸ¤¥ðŸ˜¶ðŸ«¥ðŸ˜ðŸ«¤ðŸ˜‘ðŸ«¨ðŸ˜¬ðŸ™„ðŸ˜¯ðŸ˜¦ðŸ˜§ðŸ˜®ðŸ˜²ðŸ¥±ðŸ˜´ðŸ¤¤ðŸ˜ªðŸ˜®ðŸ’¨ðŸ˜µðŸ˜µðŸ’«ðŸ¤ðŸ¥´ðŸ¤¢ðŸ¤®ðŸ¤§ðŸ˜·ðŸ¤’ðŸ¤•ðŸ¤‘ðŸ¤ ðŸ˜ˆðŸ‘¿ðŸ‘¹ðŸ‘ºðŸ¤¡ðŸ’©ðŸ‘»ðŸ’€â˜ ï¸ðŸ‘½ðŸ‘¾ðŸ¤–ðŸŽƒðŸ˜ºðŸ˜¸ðŸ˜¹ðŸ˜»ðŸ˜¼ðŸ˜½ðŸ™€ðŸ˜¿ðŸ˜¾ðŸ«¶ðŸ¤²ðŸ‘ðŸ™ŒðŸ‘ðŸ¤ðŸ‘ðŸ‘ŽðŸ‘ŠâœŠðŸ¤›ðŸ¤œðŸ«·ðŸ«¸ðŸ¤žâœŒï¸ðŸ«°ðŸ¤ŸðŸ¤˜ðŸ‘ŒðŸ¤ŒðŸ¤ðŸ«³ðŸ«´ðŸ‘ˆðŸ‘‰ðŸ‘†ðŸ‘‡â˜ï¸âœ‹ðŸ¤šðŸ–ï¸ðŸ––ðŸ‘‹ðŸ¤™ðŸ«²ðŸ«±ðŸ’ªðŸ¦¾ðŸ–•âœï¸ðŸ™ðŸ«µðŸ¦¶ðŸ¦µðŸ¦¿ðŸ’„ðŸ’‹ðŸ‘„ðŸ«¦ðŸ¦·ðŸ‘…ðŸ‘‚ðŸ¦»ðŸ‘ƒðŸ‘£ðŸ‘ï¸ðŸ‘€ðŸ«€ðŸ«ðŸ§ ðŸ—£ï¸ðŸ‘¤ðŸ‘¥ðŸ«‚ðŸ‘¶ðŸ§’ðŸ‘§ðŸ‘¦ðŸ§‘ðŸ‘©ðŸ‘¨ðŸ§‘ðŸ¦±ðŸ‘©ðŸ¦±ðŸ‘¨ðŸ¦±ðŸ§‘ðŸ¦°ðŸ‘©ðŸ¦°ðŸ‘¨ðŸ¦°ðŸ‘±ðŸ‘±â™€ï¸ðŸ‘±â™‚ï¸ðŸ§‘ðŸ¦³ðŸ‘©ðŸ¦³ðŸ‘¨ðŸ¦³ðŸ§‘ðŸ¦²ðŸ‘©ðŸ¦²ðŸ‘¨ðŸ¦²ðŸ§”ðŸ§”â™€ï¸ðŸ§”â™‚ï¸ðŸ§“ðŸ‘µðŸ‘´ðŸ‘²ðŸ‘³ðŸ‘³â™€ï¸ðŸ‘³â™‚ï¸ðŸ§•ðŸ‘®ðŸ‘®â™€ï¸ðŸ‘®â™‚ï¸ðŸ‘·ðŸ‘·â™€ï¸ðŸ‘·â™‚ï¸ðŸ’‚ðŸ’‚â™€ï¸ðŸ’‚â™‚ï¸ðŸ•µï¸ðŸ•µï¸â™€ï¸ðŸ•µï¸â™‚ï¸ðŸ§‘âš•ï¸ðŸ‘©âš•ï¸ðŸ‘¨âš•ï¸ðŸ§‘ðŸŒ¾ðŸ‘©ðŸŒ¾ðŸ‘¨ðŸŒ¾ðŸ§‘ðŸ³ðŸ‘©ðŸ³ðŸ‘¨ðŸ³ðŸ§‘ðŸŽ“ðŸ‘©ðŸŽ“ðŸ‘¨ðŸŽ“ðŸ§‘ðŸŽ¤ðŸ‘©ðŸŽ¤ðŸ‘¨ðŸŽ¤ðŸ§‘ðŸ«ðŸ‘©ðŸ«ðŸ‘¨ðŸ«ðŸ§‘ðŸ­ðŸ‘©ðŸ­ðŸ‘¨ðŸ­ðŸ§‘ðŸ’»ðŸ‘©ðŸ’»ðŸ‘¨ðŸ’»ðŸ§‘ðŸ’¼ðŸ‘©ðŸ’¼ðŸ‘¨ðŸ’¼ðŸ§‘ðŸ”§ðŸ‘©ðŸ”§ðŸ‘¨ðŸ”§ðŸ§‘ðŸ”¬ðŸ‘©ðŸ”¬ðŸ‘¨ðŸ”¬ðŸ§‘ðŸŽ¨ðŸ‘©ðŸŽ¨ðŸ‘¨ðŸŽ¨ðŸ§‘ðŸš’ðŸ‘©ðŸš’ðŸ‘¨ðŸš’ðŸ§‘âœˆï¸ðŸ‘©âœˆï¸ðŸ‘¨âœˆï¸ðŸ§‘ðŸš€ðŸ‘©ðŸš€ðŸ‘¨ðŸš€ðŸ§‘âš–ï¸ðŸ‘©âš–ï¸ðŸ‘¨âš–ï¸ðŸ‘°ðŸ‘°â™€ï¸ðŸ‘°â™‚ï¸ðŸ¤µðŸ¤µâ™€ï¸ðŸ¤µâ™‚ï¸ðŸ«…ðŸ‘¸ðŸ¤´ðŸ¦¸ðŸ¦¸â™€ï¸ðŸ¦¸â™‚ï¸ðŸ¦¹ðŸ¦¹â™€ï¸ðŸ¦¹â™‚ï¸ðŸ¥·ðŸ§‘ðŸŽ„ðŸ¤¶ðŸŽ…ðŸ§™ðŸ§™â™€ï¸ðŸ§™â™‚ï¸ðŸ§ðŸ§â™€ï¸ðŸ§â™‚ï¸ðŸ§ŒðŸ§›ðŸ§›â™€ï¸ðŸ§›â™‚ï¸ðŸ§ŸðŸ§Ÿâ™€ï¸ðŸ§Ÿâ™‚ï¸ðŸ§žðŸ§žâ™€ï¸ðŸ§žâ™‚ï¸ðŸ§œðŸ§œâ™€ï¸ðŸ§œâ™‚ï¸ðŸ§šðŸ§šâ™€ï¸ðŸ§šâ™‚ï¸ðŸ‘¼ðŸ«„ðŸ¤°ðŸ«ƒðŸ¤±ðŸ§‘ðŸ¼ðŸ‘©ðŸ¼ðŸ‘¨ðŸ¼ðŸ™‡ðŸ™‡â™€ï¸ðŸ™‡â™‚ï¸ðŸ’ðŸ’â™€ï¸ðŸ’â™‚ï¸ðŸ™…ðŸ™…â™€ï¸ðŸ™…â™‚ï¸ðŸ™†ðŸ™†â™€ï¸ðŸ™†â™‚ï¸ðŸ™‹ðŸ™‹â™€ï¸ðŸ™‹â™‚ï¸ðŸ§ðŸ§â™€ï¸ðŸ§â™‚ï¸ðŸ¤¦ðŸ¤¦â™€ï¸ðŸ¤¦â™‚ï¸ðŸ¤·ðŸ¤·â™€ï¸ðŸ¤·â™‚ï¸ðŸ™ŽðŸ™Žâ™€ï¸ðŸ™Žâ™‚ï¸ðŸ™ðŸ™â™€ï¸ðŸ™â™‚ï¸ðŸ’‡ðŸ’‡â™€ï¸ðŸ’‡â™‚ï¸ðŸ’†ðŸ’†â™€ï¸ðŸ’†â™‚ï¸ðŸ§–ðŸ§–â™€ï¸ðŸ§–â™‚ï¸ðŸ’…ðŸ¤³ðŸ’ƒðŸ•ºðŸ‘¯ðŸ‘¯â™€ï¸ðŸ‘¯â™‚ï¸ðŸ•´ï¸ðŸ§‘ðŸ¦½ðŸ‘©ðŸ¦½ðŸ‘¨ðŸ¦½ðŸ§‘ðŸ¦½âž¡ï¸ðŸ‘©ðŸ¦½âž¡ï¸ðŸ‘¨ðŸ¦½âž¡ï¸ðŸ§‘ðŸ¦¼ðŸ‘©ðŸ¦¼ðŸ‘¨ðŸ¦¼ðŸ§‘ðŸ¦¼âž¡ï¸ðŸ‘©ðŸ¦¼âž¡ï¸ðŸ‘¨ðŸ¦¼âž¡ï¸ðŸš¶ðŸš¶â™€ï¸ðŸš¶â™‚ï¸ðŸš¶âž¡ï¸ðŸš¶â™€ï¸âž¡ï¸ðŸš¶â™‚ï¸âž¡ï¸ðŸ§‘ðŸ¦¯ðŸ‘©ðŸ¦¯ðŸ‘¨ðŸ¦¯ðŸ§‘ðŸ¦¯âž¡ï¸ðŸ‘©ðŸ¦¯âž¡ï¸ðŸ‘¨ðŸ¦¯âž¡ï¸ðŸ§ŽðŸ§Žâ™€ï¸ðŸ§Žâ™‚ï¸ðŸ§Žâž¡ï¸ðŸ§Žâ™€ï¸âž¡ï¸ðŸ§Žâ™‚ï¸âž¡ï¸ðŸƒðŸƒâ™€ï¸ðŸƒâ™‚ï¸ðŸƒâž¡ï¸ðŸƒâ™€ï¸âž¡ï¸ðŸƒâ™‚ï¸âž¡ï¸ðŸ§ðŸ§â™€ï¸ðŸ§â™‚ï¸ðŸ§‘ðŸ¤ðŸ§‘ðŸ‘«ðŸ‘­ðŸ‘¬ðŸ’‘ðŸ‘©â¤ï¸ðŸ‘¨ðŸ‘©â¤ï¸ðŸ‘©ðŸ‘¨â¤ï¸ðŸ‘¨ðŸ’ðŸ‘©â¤ï¸ðŸ’‹ðŸ‘¨ðŸ‘©â¤ï¸ðŸ’‹ðŸ‘©ðŸ‘¨â¤ï¸ðŸ’‹ðŸ‘¨ðŸ§‘ðŸ§‘ðŸ§’ðŸ§‘ðŸ§‘ðŸ§’ðŸ§’ðŸ§‘ðŸ§’ðŸ§’ðŸ§‘ðŸ§’ðŸ‘ªðŸ‘¨ðŸ‘©ðŸ‘¦ðŸ‘¨ðŸ‘©ðŸ‘§ðŸ‘¨ðŸ‘©ðŸ‘§ðŸ‘¦ðŸ‘¨ðŸ‘©ðŸ‘¦ðŸ‘¦ðŸ‘¨ðŸ‘©ðŸ‘§ðŸ‘§ðŸ‘©ðŸ‘©ðŸ‘¦ðŸ‘©ðŸ‘©ðŸ‘§ðŸ‘©ðŸ‘©ðŸ‘§ðŸ‘¦ðŸ‘©ðŸ‘©ðŸ‘¦ðŸ‘¦ðŸ‘©ðŸ‘©ðŸ‘§ðŸ‘§ðŸ‘¨ðŸ‘¨ðŸ‘¦ðŸ‘¨ðŸ‘¨ðŸ‘§ðŸ‘¨ðŸ‘¨ðŸ‘§ðŸ‘¦ðŸ‘¨ðŸ‘¨ðŸ‘¦ðŸ‘¦ðŸ‘¨ðŸ‘¨ðŸ‘§ðŸ‘§ðŸ‘©ðŸ‘¦ðŸ‘©ðŸ‘§ðŸ‘©ðŸ‘§ðŸ‘¦ðŸ‘©ðŸ‘¦ðŸ‘¦ðŸ‘©ðŸ‘§ðŸ‘§ðŸ‘¨ðŸ‘¦ðŸ‘¨ðŸ‘§ðŸ‘¨ðŸ‘§ðŸ‘¦ðŸ‘¨ðŸ‘¦ðŸ‘¦ðŸ‘¨ðŸ‘§ðŸ‘§ðŸª¢ðŸ§¶ðŸ§µðŸª¡ðŸ§¥ðŸ¥¼ðŸ¦ºðŸ‘šðŸ‘•ðŸ‘–ðŸ©²ðŸ©³ðŸ‘”ðŸ‘—ðŸ‘™ðŸ©±ðŸ‘˜ðŸ¥»ðŸ©´ðŸ¥¿ðŸ‘ ðŸ‘¡ðŸ‘¢ðŸ‘žðŸ‘ŸðŸ¥¾ðŸ§¦ðŸ§¤ðŸ§£ðŸŽ©ðŸ§¢ðŸ‘’ðŸŽ“â›‘ï¸ðŸª–ðŸ‘‘ðŸ’ðŸ‘ðŸ‘›ðŸ‘œðŸ’¼ðŸŽ’ðŸ§³ðŸ‘“ðŸ•¶ï¸ðŸ¥½ðŸŒ‚',
        // Animals & Nature
        'ðŸ¶ðŸ±ðŸ­ðŸ¹ðŸ°ðŸ¦ŠðŸ»ðŸ¼ðŸ»â„ï¸ðŸ¨ðŸ¯ðŸ¦ðŸ®ðŸ·ðŸ½ðŸ¸ðŸµðŸ™ˆðŸ™‰ðŸ™ŠðŸ’ðŸ”ðŸ§ðŸ¦ðŸ¤ðŸ£ðŸ¥ðŸª¿ðŸ¦†ðŸ¦â¬›ðŸ¦…ðŸ¦‰ðŸ¦‡ðŸºðŸ—ðŸ´ðŸ¦„ðŸ«ŽðŸðŸª±ðŸ›ðŸ¦‹ðŸŒðŸžðŸœðŸª°ðŸª²ðŸª³ðŸ¦ŸðŸ¦—ðŸ•·ï¸ðŸ•¸ï¸ðŸ¦‚ðŸ¢ðŸðŸ¦ŽðŸ¦–ðŸ¦•ðŸ™ðŸ¦‘ðŸª¼ðŸ¦ðŸ¦žðŸ¦€ðŸ¡ðŸ ðŸŸðŸ¬ðŸ³ðŸ‹ðŸ¦ˆðŸ¦­ðŸŠðŸ…ðŸ†ðŸ¦“ðŸ¦ðŸ¦§ðŸ¦£ðŸ˜ðŸ¦›ðŸ¦ðŸªðŸ«ðŸ¦’ðŸ¦˜ðŸ¦¬ðŸƒðŸ‚ðŸ„ðŸ«ðŸŽðŸ–ðŸðŸ‘ðŸ¦™ðŸðŸ¦ŒðŸ•ðŸ©ðŸ¦®ðŸ•ðŸ¦ºðŸˆðŸˆâ¬›ðŸª¶ðŸª½ðŸ“ðŸ¦ƒðŸ¦¤ðŸ¦šðŸ¦œðŸ¦¢ðŸ¦©ðŸ•Šï¸ðŸ‡ðŸ¦ðŸ¦¨ðŸ¦¡ðŸ¦«ðŸ¦¦ðŸ¦¥ðŸðŸ€ðŸ¿ï¸ðŸ¦”ðŸ¾ðŸ‰ðŸ²ðŸ¦ðŸ”¥ðŸŒµðŸŽ„ðŸŒ²ðŸŒ³ðŸŒ´ðŸªµðŸŒ±ðŸŒ¿â˜˜ï¸ðŸ€ðŸŽðŸª´ðŸŽ‹ðŸƒðŸ‚ðŸðŸªºðŸª¹ðŸ„ðŸ„ðŸŸ«ðŸšðŸª¸ðŸª¨ðŸŒ¾ðŸ’ðŸŒ·ðŸŒ¹ðŸ¥€ðŸª»ðŸª·ðŸŒºðŸŒ¸ðŸŒ¼ðŸŒ»ðŸŒžðŸŒðŸŒ›ðŸŒœðŸŒšðŸŒ•ðŸŒ–ðŸŒ—ðŸŒ˜ðŸŒ‘ðŸŒ’ðŸŒ“ðŸŒ”ðŸŒ™ðŸŒŽðŸŒðŸŒðŸªðŸ’«â­ðŸŒŸâœ¨âš¡ï¸â˜„ï¸ðŸ’¥ðŸ”¥ðŸŒªï¸ðŸŒˆâ˜€ï¸ðŸŒ¤ï¸â›…ðŸŒ¥ï¸â˜ï¸ðŸŒ¦ï¸ðŸŒ§ï¸â›ˆï¸ðŸŒ©ï¸ðŸŒ¨ï¸â„ï¸â˜ƒï¸â›„ðŸŒ¬ï¸ðŸ’¨ðŸ’§ðŸ’¦ðŸ«§â˜”â˜‚ï¸ðŸŒŠðŸŒ«ï¸',
        // Food & Drink
        'ðŸðŸŽðŸðŸŠðŸ‹ðŸ‹ðŸŸ©ðŸŒðŸ‰ðŸ‡ðŸ“ðŸ«ðŸˆðŸ’ðŸ‘ðŸ¥­ðŸðŸ¥¥ðŸ¥ðŸ…ðŸ†ðŸ¥‘ðŸ«›ðŸ¥¦ðŸ¥¬ðŸ¥’ðŸŒ¶ï¸ðŸ«‘ðŸŒ½ðŸ¥•ðŸ«’ðŸ§„ðŸ§…ðŸ¥”ðŸ ðŸ«šðŸ¥ðŸ¥¯ðŸžðŸ¥–ðŸ¥¨ðŸ§€ðŸ¥šðŸ³ðŸ§ˆðŸ¥žðŸ§‡ðŸ¥“ðŸ¥©ðŸ—ðŸ–ðŸ¦´ðŸŒ­ðŸ”ðŸŸðŸ•ðŸ«“ðŸ¥ªðŸ¥™ðŸ§†ðŸŒ®ðŸŒ¯ðŸ«”ðŸ¥—ðŸ¥˜ðŸ«•ðŸ¥«ðŸ«™ðŸðŸœðŸ²ðŸ›ðŸ£ðŸ±ðŸ¥ŸðŸ¦ªðŸ¤ðŸ™ðŸšðŸ˜ðŸ¥ðŸ¥ ðŸ¥®ðŸ¢ðŸ¡ðŸ§ðŸ¨ðŸ¦ðŸ¥§ðŸ§ðŸ°ðŸŽ‚ðŸ®ðŸ­ðŸ¬ðŸ«ðŸ¿ðŸ©ðŸªðŸŒ°ðŸ¥œðŸ«˜ðŸ¯ðŸ¥›ðŸ«—ðŸ¼ðŸ«–â˜•ðŸµðŸ§‰ðŸ§ƒðŸ¥¤ðŸ§‹ðŸ¶ðŸºðŸ»ðŸ¥‚ðŸ·ðŸ¥ƒðŸ¸ðŸ¹ðŸ¾ðŸ§ŠðŸ¥„ðŸ´ðŸ½ï¸ðŸ¥£ðŸ¥¡ðŸ¥¢ðŸ§‚',
        // Activity
        'âš½ðŸ€ðŸˆâš¾ðŸ¥ŽðŸŽ¾ðŸðŸ‰ðŸ¥ðŸŽ±ðŸª€ðŸ“ðŸ¸ðŸ’ðŸ‘ðŸ¥ðŸðŸªƒðŸ¥…â›³ðŸªðŸ›ðŸ¹ðŸŽ£ðŸ¤¿ðŸ¥ŠðŸ¥‹ðŸŽ½ðŸ›¹ðŸ›¼ðŸ›·â›¸ï¸ðŸ¥ŒðŸŽ¿â›·ï¸ðŸ‚ðŸª‚ðŸ‹ï¸ðŸ‹ï¸â™€ï¸ðŸ‹ï¸â™‚ï¸ðŸ¤¼ðŸ¤¼â™€ï¸ðŸ¤¼â™‚ï¸ðŸ¤¸ðŸ¤¸â™€ï¸ðŸ¤¸â™‚ï¸â›¹ï¸â›¹ï¸â™€ï¸â›¹ï¸â™‚ï¸ðŸ¤ºðŸ¤¾ðŸ¤¾â™€ï¸ðŸ¤¾â™‚ï¸ðŸŒï¸ðŸŒï¸â™€ï¸ðŸŒï¸â™‚ï¸ðŸ‡ðŸ§˜ðŸ§˜â™€ï¸ðŸ§˜â™‚ï¸ðŸ„ðŸ„â™€ï¸ðŸ„â™‚ï¸ðŸŠðŸŠâ™€ï¸ðŸŠâ™‚ï¸ðŸ¤½ðŸ¤½â™€ï¸ðŸ¤½â™‚ï¸ðŸš£ðŸš£â™€ï¸ðŸš£â™‚ï¸ðŸ§—ðŸ§—â™€ï¸ðŸ§—â™‚ï¸ðŸšµðŸšµâ™€ï¸ðŸšµâ™‚ï¸ðŸš´ðŸš´â™€ï¸ðŸš´â™‚ï¸ðŸ†ðŸ¥‡ðŸ¥ˆðŸ¥‰ðŸ…ðŸŽ–ï¸ðŸµï¸ðŸŽ—ï¸ðŸŽ«ðŸŽŸï¸ðŸŽªðŸ¤¹ðŸ¤¹â™€ï¸ðŸ¤¹â™‚ï¸ðŸŽ­ðŸ©°ðŸŽ¨ðŸŽ¬ðŸŽ¤ðŸŽ§ðŸŽ¼ðŸŽ¹ðŸª‡ðŸ¥ðŸª˜ðŸŽ·ðŸŽºðŸª—ðŸŽ¸ðŸª•ðŸŽ»ðŸªˆðŸŽ²â™Ÿï¸ðŸŽ¯ðŸŽ³ðŸŽ®ðŸŽ°ðŸ§©',
        // Travel & Places
        'ðŸš—ðŸš•ðŸš™ðŸ›»ðŸšðŸšŒðŸšŽðŸŽï¸ðŸš“ðŸš‘ðŸš’ðŸššðŸš›ðŸšœðŸ¦¯ðŸ¦½ðŸ¦¼ðŸ©¼ðŸ›´ðŸš²ðŸ›µðŸï¸ðŸ›ºðŸ›žðŸš¨ðŸš”ðŸšðŸš˜ðŸš–ðŸš¡ðŸš ðŸšŸðŸšƒðŸš‹ðŸšžðŸšðŸš„ðŸš…ðŸšˆðŸš‚ðŸš†ðŸš‡ðŸšŠðŸš‰âœˆï¸ðŸ›«ðŸ›¬ðŸ›©ï¸ðŸ’ºðŸ›°ï¸ðŸš€ðŸ›¸ðŸšðŸ›¶â›µðŸš¤ðŸ›¥ï¸ðŸ›³ï¸â›´ï¸ðŸš¢ðŸ›Ÿâš“ðŸªâ›½ðŸš§ðŸš¦ðŸš¥ðŸšðŸ—ºï¸ðŸ—¿ðŸ—½ðŸ—¼ðŸ°ðŸ¯ðŸŸï¸ðŸŽ¡ðŸŽ¢ðŸŽ â›²â›±ï¸ðŸ–ï¸ðŸï¸ðŸœï¸ðŸŒ‹â›°ï¸ðŸ”ï¸ðŸ—»ðŸ•ï¸â›ºðŸ ðŸ¡ðŸ˜ï¸ðŸšï¸ðŸ›–ðŸ—ï¸ðŸ­ðŸ¢ðŸ¬ðŸ£ðŸ¤ðŸ¥ðŸ¦ðŸ¨ðŸªðŸ«ðŸ©ðŸ’’ðŸ›ï¸â›ªðŸ•ŒðŸ•ðŸ›•ðŸ•‹â›©ï¸ðŸ›¤ï¸ðŸ›£ï¸ðŸ—¾ðŸŽ‘ðŸžï¸ðŸŒ…ðŸŒ„ðŸŒ ðŸŽ‡ðŸŽ†ðŸŒ‡ðŸŒ†ðŸ™ï¸ðŸŒƒðŸŒŒðŸŒ‰ðŸŒ',
        // Objects
        'âŒšðŸ“±ðŸ“²ðŸ’»âŒ¨ï¸ðŸ–¥ï¸ðŸ–¨ï¸ðŸ–±ï¸ðŸ–²ï¸ðŸ•¹ï¸ðŸ—œï¸ðŸ’½ðŸ’¾ðŸ’¿ðŸ“€ðŸ“¼ðŸ“·ðŸ“¸ðŸ“¹ðŸŽ¥ðŸ“½ï¸ðŸŽžï¸ðŸ“žâ˜Žï¸ðŸ“ŸðŸ“ ðŸ“ºðŸ“»ðŸŽ™ï¸ðŸŽšï¸ðŸŽ›ï¸ðŸ§­â±ï¸â²ï¸â°ðŸ•°ï¸âŒ›â³ðŸ“¡ðŸ”‹ðŸª«ðŸ”ŒðŸ’¡ðŸ”¦ðŸ•¯ï¸ðŸª”ðŸ§¯ðŸ›¢ï¸ðŸ’¸ðŸ’µðŸ’´ðŸ’¶ðŸ’·ðŸª™ðŸ’°ðŸ’³ðŸªªðŸ’Žâš–ï¸ðŸªœðŸ§°ðŸª›ðŸ”§ðŸ”¨âš’ï¸ðŸ› ï¸â›ï¸ðŸªšðŸ”©âš™ï¸ðŸª¤ðŸ§±â›“ï¸â›“ï¸ðŸ’¥ðŸ§²ðŸ”«ðŸ’£ðŸ§¨ðŸª“ðŸ”ªðŸ—¡ï¸âš”ï¸ðŸ›¡ï¸ðŸš¬âš°ï¸ðŸª¦âš±ï¸ðŸºðŸ”®ðŸ“¿ðŸ§¿ðŸª¬ðŸ’ˆâš—ï¸ðŸ”­ðŸ”¬ðŸ•³ï¸ðŸ©»ðŸ©¹ðŸ©ºðŸ’ŠðŸ’‰ðŸ©¸ðŸ§¬ðŸ¦ ðŸ§«ðŸ§ªðŸŒ¡ï¸ðŸ§¹ðŸª ðŸ§ºðŸ§»ðŸš½ðŸš°ðŸš¿ðŸ›ðŸ›€ðŸ§¼ðŸª¥ðŸª’ðŸª®ðŸ§½ðŸª£ðŸ§´ðŸ›Žï¸ðŸ”‘ðŸ—ï¸ðŸšªðŸª‘ðŸ›‹ï¸ðŸ›ï¸ðŸ›ŒðŸ§¸ðŸª†ðŸ–¼ï¸ðŸªžðŸªŸðŸ›ï¸ðŸ›’ðŸŽðŸŽˆðŸŽðŸŽ€ðŸª„ðŸª…ðŸŽŠðŸŽ‰ðŸŽŽðŸª­ðŸ®ðŸŽðŸª©ðŸ§§âœ‰ï¸ðŸ“©ðŸ“¨ðŸ“§ðŸ’ŒðŸ“¥ðŸ“¤ðŸ“¦ðŸ·ï¸ðŸª§ðŸ“ªðŸ“«ðŸ“¬ðŸ“­ðŸ“®ðŸ“¯ðŸ“œðŸ“ƒðŸ“„ðŸ“‘ðŸ§¾ðŸ“ŠðŸ“ˆðŸ“‰ðŸ—’ï¸ðŸ—“ï¸ðŸ“†ðŸ“…ðŸ—‘ï¸ðŸ“‡ðŸ—ƒï¸ðŸ—³ï¸ðŸ—„ï¸ðŸ“‹ðŸ“ðŸ“‚ðŸ—‚ï¸ðŸ—žï¸ðŸ“°ðŸ““ðŸ“”ðŸ“’ðŸ“•ðŸ“—ðŸ“˜ðŸ“™ðŸ“šðŸ“–ðŸ”–ðŸ§·ðŸ”—ðŸ“ŽðŸ–‡ï¸ðŸ“ðŸ“ðŸ§®ðŸ“ŒðŸ“âœ‚ï¸ðŸ–Šï¸ðŸ–‹ï¸âœ’ï¸ðŸ–Œï¸ðŸ–ï¸ðŸ“âœï¸ðŸ”ðŸ”ŽðŸ”ðŸ”ðŸ”’ðŸ”“',
        // Symbols
        'ðŸ©·â¤ï¸ðŸ§¡ðŸ’›ðŸ’šðŸ©µðŸ’™ðŸ’œðŸ–¤ðŸ©¶ðŸ¤ðŸ¤ŽðŸ’”â£ï¸ðŸ’•ðŸ’žðŸ’“ðŸ’—ðŸ’–ðŸ’˜ðŸ’â¤ï¸ðŸ©¹â¤ï¸ðŸ”¥ðŸ’Ÿâ˜®ï¸âœï¸â˜ªï¸ðŸ•‰ï¸â˜¸ï¸ðŸª¯âœ¡ï¸ðŸ”¯ðŸ•Žâ˜¯ï¸â˜¦ï¸ðŸ›â›Žâ™ˆâ™‰â™Šâ™‹â™Œâ™â™Žâ™â™â™‘â™’â™“ðŸ†”âš›ï¸ðŸ‰‘â˜¢ï¸â˜£ï¸ðŸ“´ðŸ“³ðŸˆ¶ðŸˆšðŸˆ¸ðŸˆºðŸˆ·ï¸âœ´ï¸ðŸ†šðŸ’®ðŸ‰ãŠ™ï¸ãŠ—ï¸ðŸˆ´ðŸˆµðŸˆ¹ðŸˆ²ðŸ…°ï¸ðŸ…±ï¸ðŸ†ŽðŸ†‘ðŸ…¾ï¸ðŸ†˜âŒâ­•ðŸ›‘â›”ðŸ“›ðŸš«ðŸ’¯ðŸ’¢â™¨ï¸ðŸš·ðŸš¯ðŸš³ðŸš±ðŸ”žðŸ“µðŸš­â—â•â“â”â€¼ï¸â‰ï¸ðŸ”…ðŸ”†ã€½ï¸âš ï¸ðŸš¸ðŸ”±âšœï¸ðŸ”°â™»ï¸âœ…ðŸˆ¯ðŸ’¹â‡ï¸âœ³ï¸âŽðŸŒðŸ’ â“‚ï¸ðŸŒ€ðŸ’¤ðŸ§ðŸš¾â™¿ðŸ…¿ï¸ðŸ›—ðŸˆ³ðŸˆ‚ï¸ðŸ›‚ðŸ›ƒðŸ›„ðŸ›…ðŸ›œðŸš¹ðŸšºðŸš¼ðŸš»ðŸš®ðŸŽ¦ðŸ“¶ðŸˆðŸ”£â„¹ï¸ðŸ”¤ðŸ”¡ðŸ” ðŸ†–ðŸ†—ðŸ†™ðŸ†’ðŸ†•ðŸ†“0ï¸âƒ£1ï¸âƒ£2ï¸âƒ£3ï¸âƒ£4ï¸âƒ£5ï¸âƒ£6ï¸âƒ£7ï¸âƒ£8ï¸âƒ£9ï¸âƒ£ðŸ”ŸðŸ”¢#ï¸âƒ£*ï¸âƒ£âï¸â–¶ï¸â¸ï¸â¯ï¸â¹ï¸âºï¸â­ï¸â®ï¸â©âªâ«â¬â—€ï¸ðŸ”¼ðŸ”½âž¡ï¸â¬…ï¸â¬†ï¸â¬‡ï¸â†—ï¸â†˜ï¸â†™ï¸â†–ï¸â†•ï¸â†”ï¸â†ªï¸â†©ï¸â¤´ï¸â¤µï¸ðŸ”€ðŸ”ðŸ”‚ðŸ”„ðŸ”ƒðŸŽµðŸŽ¶âž•âž–âž—âœ–ï¸ðŸŸ°â™¾ï¸ðŸ’²ðŸ’±â„¢ï¸Â©ï¸Â®ï¸ã€°ï¸âž°âž¿ðŸ”šðŸ”™ðŸ”›ðŸ”ðŸ”œâœ”ï¸â˜‘ï¸ðŸ”˜âšªâš«ðŸ”´ðŸ”µðŸŸ¤ðŸŸ£ðŸŸ¢ðŸŸ¡ðŸŸ ðŸ”ºðŸ”»ðŸ”¸ðŸ”¹ðŸ”¶ðŸ”·ðŸ”³ðŸ”²â–ªï¸â–«ï¸â—¾â—½â—¼ï¸â—»ï¸â¬›â¬œðŸŸ§ðŸŸ¦ðŸŸ¥ðŸŸ«ðŸŸªðŸŸ©ðŸŸ¨ðŸ”ˆðŸ”‡ðŸ”‰ðŸ”ŠðŸ””ðŸ”•ðŸ“£ðŸ“¢ðŸ—¨ï¸ðŸ‘ï¸ðŸ—¨ï¸ðŸ’¬ðŸ’­ðŸ—¯ï¸â™ ï¸â™£ï¸â™¥ï¸â™¦ï¸ðŸƒðŸŽ´ðŸ€„ðŸ•ðŸ•‘ðŸ•’ðŸ•“ðŸ•”ðŸ••ðŸ•–ðŸ•—ðŸ•˜ðŸ•™ðŸ•šðŸ•›ðŸ•œðŸ•ðŸ•žðŸ•ŸðŸ• ðŸ•¡ðŸ•¢ðŸ•£ðŸ•¤ðŸ•¥ðŸ•¦ðŸ•§â™€ï¸â™‚ï¸âš§âš•ï¸',
        // Flags
        'ðŸ³ï¸ðŸ´ðŸ´â˜ ï¸ðŸðŸš©ðŸ³ï¸ðŸŒˆðŸ³ï¸âš§ï¸ðŸ‡ºðŸ‡³ðŸ‡¦ðŸ‡«ðŸ‡¦ðŸ‡½ðŸ‡¦ðŸ‡±ðŸ‡©ðŸ‡¿ðŸ‡¦ðŸ‡¸ðŸ‡¦ðŸ‡©ðŸ‡¦ðŸ‡´ðŸ‡¦ðŸ‡®ðŸ‡¦ðŸ‡¶ðŸ‡¦ðŸ‡¬ðŸ‡¦ðŸ‡·ðŸ‡¦ðŸ‡²ðŸ‡¦ðŸ‡¼ðŸ‡¦ðŸ‡ºðŸ‡¦ðŸ‡¹ðŸ‡¦ðŸ‡¿ðŸ‡§ðŸ‡¸ðŸ‡§ðŸ‡­ðŸ‡§ðŸ‡©ðŸ‡§ðŸ‡§ðŸ‡§ðŸ‡¾ðŸ‡§ðŸ‡ªðŸ‡§ðŸ‡¿ðŸ‡§ðŸ‡¯ðŸ‡§ðŸ‡²ðŸ‡§ðŸ‡¹ðŸ‡§ðŸ‡´ðŸ‡§ðŸ‡¦ðŸ‡§ðŸ‡¼ðŸ‡§ðŸ‡·ðŸ‡®ðŸ‡´ðŸ‡»ðŸ‡¬ðŸ‡§ðŸ‡³ðŸ‡§ðŸ‡¬ðŸ‡§ðŸ‡«ðŸ‡§ðŸ‡®ðŸ‡°ðŸ‡­ðŸ‡¨ðŸ‡²ðŸ‡¨ðŸ‡¦ðŸ‡®ðŸ‡¨ðŸ‡¨ðŸ‡»ðŸ‡§ðŸ‡¶ðŸ‡°ðŸ‡¾ðŸ‡¨ðŸ‡«ðŸ‡¹ðŸ‡©ðŸ‡¨ðŸ‡±ðŸ‡¨ðŸ‡³ðŸ‡¨ðŸ‡½ðŸ‡¨ðŸ‡¨ðŸ‡¨ðŸ‡´ðŸ‡°ðŸ‡²ðŸ‡¨ðŸ‡¬ðŸ‡¨ðŸ‡©ðŸ‡¨ðŸ‡°ðŸ‡¨ðŸ‡·ðŸ‡¨ðŸ‡®ðŸ‡­ðŸ‡·ðŸ‡¨ðŸ‡ºðŸ‡¨ðŸ‡¼ðŸ‡¨ðŸ‡¾ðŸ‡¨ðŸ‡¿ðŸ‡©ðŸ‡°ðŸ‡©ðŸ‡¯ðŸ‡©ðŸ‡²ðŸ‡©ðŸ‡´ðŸ‡ªðŸ‡¨ðŸ‡ªðŸ‡¬ðŸ‡¸ðŸ‡»ðŸ‡¬ðŸ‡¶ðŸ‡ªðŸ‡·ðŸ‡ªðŸ‡ªðŸ‡ªðŸ‡¹ðŸ‡ªðŸ‡ºðŸ‡«ðŸ‡°ðŸ‡«ðŸ‡´ðŸ‡«ðŸ‡¯ðŸ‡«ðŸ‡®ðŸ‡«ðŸ‡·ðŸ‡¬ðŸ‡«ðŸ‡µðŸ‡«ðŸ‡¹ðŸ‡«ðŸ‡¬ðŸ‡¦ðŸ‡¬ðŸ‡²ðŸ‡¬ðŸ‡ªðŸ‡©ðŸ‡ªðŸ‡¬ðŸ‡­ðŸ‡¬ðŸ‡®ðŸ‡¬ðŸ‡·ðŸ‡¬ðŸ‡±ðŸ‡¬ðŸ‡©ðŸ‡¬ðŸ‡µðŸ‡¬ðŸ‡ºðŸ‡¬ðŸ‡¹ðŸ‡¬ðŸ‡¬ðŸ‡¬ðŸ‡³ðŸ‡¬ðŸ‡¼ðŸ‡¬ðŸ‡¾ðŸ‡­ðŸ‡¹ðŸ‡­ðŸ‡³ðŸ‡­ðŸ‡°ðŸ‡­ðŸ‡ºðŸ‡®ðŸ‡¸ðŸ‡®ðŸ‡³ðŸ‡®ðŸ‡©ðŸ‡®ðŸ‡·ðŸ‡®ðŸ‡¶ðŸ‡®ðŸ‡ªðŸ‡®ðŸ‡²ðŸ‡®ðŸ‡±ðŸ‡®ðŸ‡¹ðŸ‡¯ðŸ‡²ðŸ‡¯ðŸ‡µðŸŽŒðŸ‡¯ðŸ‡ªðŸ‡¯ðŸ‡´ðŸ‡°ðŸ‡¿ðŸ‡°ðŸ‡ªðŸ‡°ðŸ‡®ðŸ‡½ðŸ‡°ðŸ‡°ðŸ‡¼ðŸ‡°ðŸ‡¬ðŸ‡±ðŸ‡¦ðŸ‡±ðŸ‡»ðŸ‡±ðŸ‡§ðŸ‡±ðŸ‡¸ðŸ‡±ðŸ‡·ðŸ‡±ðŸ‡¾ðŸ‡±ðŸ‡®ðŸ‡±ðŸ‡¹ðŸ‡±ðŸ‡ºðŸ‡²ðŸ‡´ðŸ‡²ðŸ‡°ðŸ‡²ðŸ‡¬ðŸ‡²ðŸ‡¼ðŸ‡²ðŸ‡¾ðŸ‡²ðŸ‡»ðŸ‡²ðŸ‡±ðŸ‡²ðŸ‡¹ðŸ‡²ðŸ‡­ðŸ‡²ðŸ‡¶ðŸ‡²ðŸ‡·ðŸ‡²ðŸ‡ºðŸ‡¾ðŸ‡¹ðŸ‡²ðŸ‡½ðŸ‡«ðŸ‡²ðŸ‡²ðŸ‡©ðŸ‡²ðŸ‡¨ðŸ‡²ðŸ‡³ðŸ‡²ðŸ‡ªðŸ‡²ðŸ‡¸ðŸ‡²ðŸ‡¦ðŸ‡²ðŸ‡¿ðŸ‡²ðŸ‡²ðŸ‡³ðŸ‡¦ðŸ‡³ðŸ‡·ðŸ‡³ðŸ‡µðŸ‡³ðŸ‡±ðŸ‡³ðŸ‡¨ðŸ‡³ðŸ‡¿ðŸ‡³ðŸ‡®ðŸ‡³ðŸ‡ªðŸ‡³ðŸ‡¬ðŸ‡³ðŸ‡ºðŸ‡³ðŸ‡«ðŸ‡°ðŸ‡µðŸ‡²ðŸ‡µðŸ‡³ðŸ‡´ðŸ‡´ðŸ‡²ðŸ‡µðŸ‡°ðŸ‡µðŸ‡¼ðŸ‡µðŸ‡¸ðŸ‡µðŸ‡¦ðŸ‡µðŸ‡¬ðŸ‡µðŸ‡¾ðŸ‡µðŸ‡ªðŸ‡µðŸ‡­ðŸ‡µðŸ‡³ðŸ‡µðŸ‡±ðŸ‡µðŸ‡¹ðŸ‡µðŸ‡·ðŸ‡¶ðŸ‡¦ðŸ‡·ðŸ‡ªðŸ‡·ðŸ‡´ðŸ‡·ðŸ‡ºðŸ‡·ðŸ‡¼ðŸ‡¼ðŸ‡¸ðŸ‡¸ðŸ‡²ðŸ‡¸ðŸ‡¹ðŸ‡¨ðŸ‡¶ðŸ‡¸ðŸ‡¦ðŸ‡¸ðŸ‡³ðŸ‡·ðŸ‡¸ðŸ‡¸ðŸ‡¨ðŸ‡¸ðŸ‡±ðŸ‡¸ðŸ‡¬ðŸ‡¸ðŸ‡½ðŸ‡¸ðŸ‡°ðŸ‡¸ðŸ‡®ðŸ‡¬ðŸ‡¸ðŸ‡¸ðŸ‡§ðŸ‡¸ðŸ‡´ðŸ‡¿ðŸ‡¦ðŸ‡°ðŸ‡·ðŸ‡¸ðŸ‡¸ðŸ‡ªðŸ‡¸ðŸ‡±ðŸ‡°ðŸ‡§ðŸ‡±ðŸ‡¸ðŸ‡­ðŸ‡°ðŸ‡³ðŸ‡±ðŸ‡¨ðŸ‡µðŸ‡²ðŸ‡»ðŸ‡¨ðŸ‡¸ðŸ‡©ðŸ‡¸ðŸ‡·ðŸ‡¸ðŸ‡¿ðŸ‡¸ðŸ‡ªðŸ‡¨ðŸ‡­ðŸ‡¸ðŸ‡¾ðŸ‡¹ðŸ‡¼ðŸ‡¹ðŸ‡¯ðŸ‡¹ðŸ‡¿ðŸ‡¹ðŸ‡­ðŸ‡¹ðŸ‡±ðŸ‡¹ðŸ‡¬ðŸ‡¹ðŸ‡°ðŸ‡¹ðŸ‡´ðŸ‡¹ðŸ‡¹ðŸ‡¹ðŸ‡³ðŸ‡¹ðŸ‡·ðŸ‡¹ðŸ‡²ðŸ‡¹ðŸ‡¨ðŸ‡»ðŸ‡®ðŸ‡¹ðŸ‡»ðŸ‡ºðŸ‡¬ðŸ‡ºðŸ‡¦ðŸ‡¦ðŸ‡ªðŸ‡¬ðŸ‡§ðŸ´ðŸ´ðŸ´ðŸ‡ºðŸ‡¸ðŸ‡ºðŸ‡¾ðŸ‡ºðŸ‡¿ðŸ‡»ðŸ‡ºðŸ‡»ðŸ‡¦ðŸ‡»ðŸ‡ªðŸ‡»ðŸ‡³ðŸ‡¼ðŸ‡«ðŸ‡ªðŸ‡­ðŸ‡¾ðŸ‡ªðŸ‡¿ðŸ‡²ðŸ‡¿ðŸ‡¼ðŸ‡¦ðŸ‡¨ðŸ‡§ðŸ‡»ðŸ‡¨ðŸ‡µðŸ‡ªðŸ‡¦ðŸ‡©ðŸ‡¬ðŸ‡­ðŸ‡²ðŸ‡²ðŸ‡«ðŸ‡¸ðŸ‡¯ðŸ‡¹ðŸ‡¦ðŸ‡ºðŸ‡²'
      ];

      fs.writeFileSync(path.join(resDir, 'layout/keyboard_view.xml'), `<?xml version="1.0" encoding="utf-8"?>
<RelativeLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent" android:layout_height="wrap_content"
    android:background="#000000" android:padding="2dp">
    
    <ImageView 
        android:layout_width="match_parent" android:layout_height="0dp"
        android:src="@drawable/batman_logo" android:alpha="1.0"
        android:layout_alignTop="@+id/main_content" android:layout_alignBottom="@+id/main_content"
        android:layout_centerInParent="true" android:scaleType="fitCenter" />

    <LinearLayout android:id="@+id/main_content" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="vertical">
        <View android:layout_width="match_parent" android:layout_height="4dp" />
        
        <!-- SUGGESTION BAR -->
        <LinearLayout 
            android:id="@+id/suggestion_bar"
            android:layout_width="match_parent"
            android:layout_height="40dp"
            android:orientation="horizontal"
            android:background="#1A000000"
            android:paddingLeft="4dp"
            android:paddingRight="4dp"
            android:gravity="center_vertical">
            
            <Button 
                android:id="@+id/suggestion_1"
                android:layout_width="0dp"
                android:layout_height="36dp"
                android:layout_weight="1"
                android:layout_margin="2dp"
                android:background="@drawable/key_bg"
                android:textColor="#06B6D4"
                android:textSize="14sp"
                android:textAllCaps="false"
                android:text="" />
            
            <Button 
                android:id="@+id/suggestion_2"
                android:layout_width="0dp"
                android:layout_height="36dp"
                android:layout_weight="1"
                android:layout_margin="2dp"
                android:background="@drawable/key_bg"
                android:textColor="#06B6D4"
                android:textSize="14sp"
                android:textAllCaps="false"
                android:text="" />
            
            <Button 
                android:id="@+id/suggestion_3"
                android:layout_width="0dp"
                android:layout_height="36dp"
                android:layout_weight="1"
                android:layout_margin="2dp"
                android:background="@drawable/key_bg"
                android:textColor="#06B6D4"
                android:textSize="14sp"
                android:textAllCaps="false"
                android:text="" />
        </LinearLayout>
        
        <!-- QWERTY -->
        <LinearLayout android:id="@+id/layout_qwerty" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="vertical">
            <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal">
                <Button android:id="@+id/btn_backtick" android:text="\`" android:layout_weight="1" ${keyStyle} />
                ${'1234567890'.split('').map(k => `<Button android:id="@+id/btn_${k}" android:text="${k}" android:layout_weight="1" ${keyStyle} />`).join('')}
                <Button android:id="@+id/btn_minus" android:text="-" android:layout_weight="1" ${keyStyle} />
                <Button android:id="@+id/btn_equals" android:text="=" android:layout_weight="1" ${keyStyle} />
            </LinearLayout>
            ${createRow('qwertyuiop')}
            <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal">
                ${'asd'.split('').map(k => `<Button android:id="@+id/btn_${k}" android:text="${k}" android:layout_weight="1" ${keyStyle} />`).join('')}
                <Button android:id="@+id/btn_f" android:text="ðŸŒ¸" android:layout_weight="1" ${keyStyle} />
                ${'ghjkl'.split('').map(k => `<Button android:id="@+id/btn_${k}" android:text="${k}" android:layout_weight="1" ${keyStyle} />`).join('')}
            </LinearLayout>
            <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal">
                <Button android:id="@+id/btn_shift" android:text="â¬†" android:layout_weight="1" ${keyStyle} />
                <Button android:id="@+id/btn_z" android:text="ðŸ‘‘" android:layout_weight="1" ${keyStyle} />
                ${'xcvbnm'.split('').map(k => `<Button android:id="@+id/btn_${k}" android:text="${k}" android:layout_weight="1" ${keyStyle} />`).join('')}
                <Button android:id="@+id/btn_del" android:text="âŒ«" android:layout_weight="1" ${keyStyle} />
            </LinearLayout>
        </LinearLayout>

        <!-- SYMBOLS -->
        <LinearLayout android:id="@+id/layout_symbols" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="vertical" android:visibility="gone">
            ${symRows.map((r, i) => `
            <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal">
                ${r.split('').map((k, j) => `<Button android:id="@+id/btn_sym_${i}_${j}" android:text="${escapeXml(k)}" android:layout_weight="1" ${keyStyle} />`).join('')}
            </LinearLayout>`).join('')}
        </LinearLayout>


        <!-- EMOJIS (SCROLLABLE WITH SEARCH) -->
        <LinearLayout android:id="@+id/layout_emojis" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="vertical" android:visibility="gone" android:background="#66000000">
            <!-- Search Bar -->
            <EditText 
                android:id="@+id/emoji_search" 
                android:layout_width="match_parent" 
                android:layout_height="44dp" 
                android:background="@drawable/key_bg" 
                android:hint="Search emojis..." 
                android:textColorHint="#64748B" 
                android:textColor="#F8FAFC" 
                android:paddingLeft="12dp" 
                android:paddingRight="12dp" 
                android:layout_margin="4dp" 
                android:textSize="16sp" 
                android:singleLine="true" 
                android:imeOptions="actionSearch" />
            
            <!-- Emoji Grid -->
            <ScrollView android:id="@+id/emoji_scroll" android:layout_width="match_parent" android:layout_height="260dp" android:background="#66000000">
                <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="vertical">
                    ${emojiList.map((row, i) => {
                        const chunk = 7;
                        let blocks = "";
                        const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
                        const chars = Array.from(segmenter.segment(row)).map(s => s.segment);
                        for (let j=0; j<chars.length; j+=chunk) {
                            const slice = chars.slice(j, j+chunk);
                            blocks += `<LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal">
                                ${slice.map((e, idx) => `<Button android:id="@+id/btn_emo_${i}_${j+idx}" android:text="${escapeXml(e)}" android:layout_width="0dp" android:layout_height="54dp" android:layout_weight="1" android:background="@drawable/key_selector" android:textColor="#F8FAFC" android:layout_margin="2dp" android:textSize="24sp" />`).join('')}
                            </LinearLayout>`;
                        }
                        return blocks;
                    }).join('')}
                </LinearLayout>
            </ScrollView>
        </LinearLayout>


        <!-- BOTTOM -->
        <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal">
            <Button android:id="@+id/btn_123" android:text="@string/btn_123_text" android:layout_weight="1" ${keyStyle} />
            <Button android:id="@+id/btn_emoji_toggle" android:text="ðŸ˜Š" android:layout_width="0dp" android:layout_height="54dp" android:layout_weight="0.8" android:background="@drawable/key_selector" android:textColor="#F8FAFC" android:layout_margin="3dp" android:textSize="20sp" />
            <Button android:id="@+id/btn_space" android:text="SPACE" android:layout_width="0dp" android:layout_height="54dp" android:layout_weight="2.2" android:background="@drawable/key_selector" android:textColor="#F8FAFC" android:layout_margin="3dp" />
            <Button android:id="@+id/btn_sym_del_bottom" android:text="âŒ«" android:layout_weight="1" ${keyStyle} android:visibility="gone" />
            <Button android:id="@+id/btn_emo_del_bottom" android:text="âŒ«" android:layout_weight="1" ${keyStyle} android:visibility="gone" />
            <Button android:id="@+id/btn_enter" android:text="âŽ" android:layout_weight="1" ${keyStyle} />
        </LinearLayout>
    </LinearLayout>
</RelativeLayout>`);

      const javaDirFull = path.join(androidRoot, 'app/src/main/java/com/asadmaqbool/tictactoepro');
      const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1idGdhbnR5cWFvZ2ZmYnFqd3BtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAwMTE0OTMsImV4cCI6MjA4NTU4NzQ5M30.REKEYNNeql8X031u7hQIcGBhRBTZtanrVRfXoL0D1SE';
      
