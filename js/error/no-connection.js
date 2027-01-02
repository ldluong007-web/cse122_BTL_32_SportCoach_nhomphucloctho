(function(){
  var statusEl = document.getElementById('status');
  var statusText = document.getElementById('statusText');
  var retryBtn = document.getElementById('retryBtn');
  var retryLabel = document.getElementById('retryLabel');
  var toastZone = document.getElementById('toastZone');

  function toast(msg, ms){
    toastZone.innerHTML = '<div class="toast">' + msg + '</div>';
    clearTimeout(toast._t);
    toast._t = setTimeout(function(){ toastZone.innerHTML = ''; }, ms || 2800);
  }

  function setState(state){
    statusEl.classList.remove('online','connecting');
    if(state === 'online'){
      statusEl.classList.add('online');
      statusText.textContent = 'Đã có kết nối mạng';
    } else if(state === 'connecting'){
      statusEl.classList.add('connecting');
      statusText.textContent = 'Đang kết nối lại…';
    } else {
      statusText.textContent = 'Đang mất kết nối mạng';
    }
  }

  window.addEventListener('online', function(){ setState('online'); toast('✅ Đã có kết nối mạng trở lại.'); });
  window.addEventListener('offline', function(){ setState('offline'); toast('⚠️ Mất kết nối mạng.'); });

  retryBtn.addEventListener('click', function(){
    retryBtn.disabled = true;
    retryLabel.textContent = 'Đang kết nối lại…';
    setState('connecting');

    setTimeout(function(){
      if(navigator.onLine){
        setState('online');
        retryLabel.textContent = 'Đã kết nối';
        toast('✅ Kết nối thành công! Đang chuyển hướng…');
        setTimeout(function(){ window.location.href = 'login.html'; }, 800);
      } else {
        setState('offline');
        retryBtn.disabled = false;
        retryLabel.textContent = 'Thử kết nối lại';
        toast('❌ Vẫn chưa có kết nối. Hãy kiểm tra Wi-Fi/cáp mạng.');
      }
    }, 1600);
  });

  if(navigator.onLine){ setState('offline'); }
})();
