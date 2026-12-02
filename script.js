
const letters = {
  miss: [
    'When you miss me',
    'I wish I could close the distance right now. Until then, remember that you are part of my everyday thoughts, even when we are not talking.'
  ],
  sad: [
    'When you are sad',
    'You do not have to pretend to be okay all the time. Take a breath, be gentle with yourself, and remember that one difficult day does not define you.'
  ],
  doubt: [
    'When you doubt yourself',
    'I hope you see even a little of what I see in you: someone who keeps trying, learning, and moving forward. You do not need to be perfect to make me proud.'
  ],
  angry: [
    'When you are angry with me',
    'Let us take a moment, then talk honestly. I would rather understand what hurt you than win an argument. We are on the same side.'
  ],
  tired: [
    'When you are exhausted',
    'Rest is not something you have to earn. Put the weight down for a while. The world can wait while you take care of yourself.'
  ],
  happy: [
    'When you are happy',
    'Keep this moment. I hope you get a hundred more reasons to smile, and I hope I get to hear about every one of them.'
  ]
};

// Open When letters
const letterButtons = document.querySelectorAll('.letter');
const letterPanel = document.getElementById('letter-panel');
const letterTitle = document.getElementById('letter-title');
const letterText = document.getElementById('letter-text');
const closeLetter = document.getElementById('close-letter');

letterButtons.forEach(button => {
  button.addEventListener('click', () => {
    const letter = letters[button.dataset.letter];

    if (!letter) return;

    letterTitle.textContent = letter[0];
    letterText.textContent = letter[1];

    letterPanel.hidden = false;

    letterPanel.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  });
});

// Close letter
closeLetter.addEventListener('click', () => {
  letterPanel.hidden = true;
});

// Music player
const song = document.getElementById('song');
const musicButton = document.getElementById('music-toggle');

musicButton.addEventListener('click', async () => {
  if (song.paused) {
    try {
      await song.play();
      musicButton.textContent = 'Ⅱ Pause our song';
    } catch (error) {
      musicButton.textContent = 'Song unavailable';
    }
  } else {
    song.pause();
    musicButton.textContent = '♫ Play our song';
  }
});

// Keep button text in sync if audio ends
song.addEventListener('ended', () => {
  musicButton.textContent = '♫ Play our song';
});

