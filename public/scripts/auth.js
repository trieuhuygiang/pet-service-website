
(function(){
  var form = document.getElementById('signinForm');
  var email = document.getElementById('email');
  var pw = document.getElementById('password');
  var toggle = document.querySelector('.pw-toggle');
  var year = document.getElementById('year');
  if (year) { year.textContent = new Date().getFullYear(); }

  if (toggle && pw){
    toggle.addEventListener('click', function(){
      var show = pw.getAttribute('type') === 'password';
      pw.setAttribute('type', show ? 'text' : 'password');
      toggle.textContent = show ? 'Hide' : 'Show';
      toggle.setAttribute('aria-pressed', show ? 'true' : 'false');
    });
  }

  if (form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      // Simple client-side validation
      var ok = true;
      [email, pw].forEach(function(el){
        if (!el.checkValidity()){
          el.classList.add('error'); ok = false;
        } else {
          el.classList.remove('error');
        }
      });
      if (!ok) return;

      // Simulated sign-in flow (no backend)
      alert('Signed in successfully (demo). Replace with real backend).');
      window.location.href = 'index.html';
    });
  }
})();
