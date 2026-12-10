// 앱 정보 (버전은 index.html의 app-version 한 곳에서만 바꿔요)
(function(){
var VERSION=(document.querySelector('meta[name=app-version]')||{}).content||'1.0';
window.APP_INFO={name:'엘리몽',repo:'mini-2026/elimong',apkName:'elimong.apk',version:VERSION,online:location.protocol!=='file:',mount:'#ver',
  notes:[["1.0", "2026.12.10", ["🎲 주사위를 굴려 불·물·공기·흙 소환수를 뽑고, 전장에 마음대로 배치해 적을 막아요", "⭐ 같은 소환수 3마리를 모으면 진화해요. 진화하면 모습과 고유 스킬이 바뀌어요", "✨ 숨은 소환수 4종(태양·달·어둠·빛)을 찾아보세요", "🌳 판이 끝나면 원소 결정으로 새 원소·상점·보상 카드·각성·무한 모드를 해금해요"]]],
  privacy:'게임 기록(도감·해금·최고 기록)은 이 휴대폰에만 저장돼요. 어디에도 올리지 않아요. 인터넷은 새 버전을 확인할 때만 써요.'};
})();
