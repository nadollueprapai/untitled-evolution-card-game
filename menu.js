const mainMenu = document.getElementById("main-menu");
const gameArea = document.getElementById("game-area");
const instructions = document.getElementById("instructions");
const howToPlayButton = document.getElementById("how-to-play-button");

document.getElementById("play-button").addEventListener("click", createBattle);

howToPlayButton.addEventListener("click", () => {
    const isOpening = instructions.classList.contains("hidden");
    instructions.classList.toggle("hidden", !isOpening);
    howToPlayButton.setAttribute("aria-expanded", String(isOpening));
});

document.getElementById("main-menu-button").addEventListener("click", () => {
    gameArea.classList.add("hidden");
    mainMenu.classList.remove("hidden");
    instructions.classList.add("hidden");
    howToPlayButton.setAttribute("aria-expanded", "false");
});
