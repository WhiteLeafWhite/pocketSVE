// User-added leader. The website's original craft is Portalcraft; this app uses
// Royal/Swordcraft explicitly requested by the user, with their supplied artwork.
(function () {
  const id = 'svgdb-2808';
  const royal = window.POCKET_CATALOG.leaders.find(leader => leader.id === '100002');
  window.POCKET_CATALOG.leaders.push({
    id, name: '洛菈米亚（Ralmia）', aliases: '拉拉米亚 菈菈米亚 ララミア 2808',
    classId: '2', skinId: id, available: true,
    portrait: 'custom/ralmia/profile.png', thumbnail: 'custom/ralmia/profile.png',
    background: 'custom/ralmia/background.jpg', frame: royal.frame,
    backgroundOnly: true,
    // Original image is kept intact. Anchor the face instead of cropping to center.
    backgroundLayout: { width: 1280, height: 2119, faceX: .367, faceY: .172, targetX: .5, targetY: .64, widthScale: 1.6 },
    source: 'https://svgdb.me/leaders/2808', isDark: false,
  });
  const labels = ['打招呼', '感谢', '道歉', '赞叹', '惊讶', '思考', '挑衅'];
  window.POCKET_LINES[id] = { start: '', end: '', emotes: labels.map((label, i) => ({ icon: i + 1, text: '', label })) };
  window.POCKET_AUDIO.leaders[id] = {
    enter: 'audio/ralmia-2808-jp-008.mp3', start: '', end: '', scan: '',
    emotes: Object.fromEntries(labels.map((_, i) => [String(i + 1), `audio/ralmia-2808-jp-00${i + 1}.mp3`])),
  };
})();

// BP21-U06 is the UR printing of BP21-093.
(function () {
  const id = 'bp21-u06';
  const bishop = window.POCKET_CATALOG.leaders.find(leader => leader.id === '100006');
  const art = 'custom/elluvia/ur.png';
  window.POCKET_CATALOG.leaders.push({
    id, name: '华丽淑女·耶伦毕拉',
    aliases: '华丽淑女.耶伦毕拉 华丽淑女·耶伦毕菈 華麗なる淑女・エルヴィーラ Elluvia, Graceful Lady BP21-093 128741020',
    classId: '6', skinId: id, available: true, isDark: false, frame: bishop.frame,
    portrait: art, thumbnail: art, thumbnailPosition: '50% 12%', background: art, backgroundOnly: true,
    backgroundLayout: { width: 1086, height: 1448, faceX: .58, faceY: .248, targetX: .535, targetY: .64, widthScale: 1.45 },
  });
  window.POCKET_LINES[id] = { start: '', end: '', emotes: [] };
  window.POCKET_AUDIO.leaders[id] = {
    enter: 'audio/vo_128741020_1.mp3',
    start: 'audio/vo_128741020_3.mp3', // Evolve
    end: 'audio/vo_128741020_4.mp3',   // Death
    scan: '', emotes: {},
  };
})();

// One leader and one NDEF ID across all four reference printings.
(function () {
  const id = 'bp18-sl12';
  const rune = window.POCKET_CATALOG.leaders.find(leader => leader.id === '100003');
  const art = 'custom/ginger/leader.png';
  window.POCKET_CATALOG.leaders.push({
    id, name: '言灵使·洋荷',
    aliases: '法师 咒言灵·洋荷 灾难言灵·洋荷 水面言灵·洋荷 Ginger ジンジャー BP18-T04 BP04-038 BP04-039',
    classId: rune.classId, skinId: id, available: true, isDark: false, frame: rune.frame,
    portrait: art, thumbnail: art, thumbnailPosition: '50% 5%', background: art, backgroundOnly: true,
    backgroundLayout: { width: 1086, height: 1448, alignBelowLife: true, widthScale: 1 },
  });
  window.POCKET_LINES[id] = { start: '', end: '', emotes: [] };
  window.POCKET_AUDIO.leaders[id] = { enter: '', start: '', end: '', scan: '', emotes: {} };
})();
