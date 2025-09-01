const buttons = document.querySelectorAll('.card');

buttons.forEach(button => {
  button.addEventListener('click', () => {
    const game = button.textContent.trim().toLowerCase().replace(/ /g, '-');
    window.location.href = `start-game.html?game=${encodeURIComponent(game)}`;
  });
});
