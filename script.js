document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('signup-form');
  const successMessage = document.getElementById('signup-success');

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    successMessage.style.display = 'block';
    form.reset();
  });
});
