const gate=document.getElementById('gate');
const content=document.getElementById('content');
const form=document.getElementById('unlock-form');
const error=document.getElementById('gate-error');
form.addEventListener('submit',async e=>{
  e.preventDefault(); error.textContent='';
  try{
    const response=await fetch('/__unlock',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:document.getElementById('password').value})});
    if(response.ok){gate.hidden=true;content.hidden=false;document.getElementById('site').classList.remove('locked')}
    else error.textContent='That password did not work. Try again.';
  }catch(_){error.textContent='Could not verify the password. Please try again when the site is online.'}
});
const letters={
 miss:['When you miss me','I wish I could close the distance right now. Until then, remember that you are part of my everyday thoughts, even when we are not talking.'],
 sad:['When you are sad','You do not have to pretend to be okay all the time. Take a breath, be gentle with yourself, and remember that one difficult day does not define you.'],
 doubt:['When you doubt yourself','I hope you see even a little of what I see in you: someone who keeps trying, learning, and moving forward. You do not need to be perfect to make me proud.'],
 angry:['When you are angry with me','Let us take a moment, then talk honestly. I would rather understand what hurt you than win an argument. We are on the same side.'],
 tired:['When you are exhausted','Rest is not something you have to earn. Put the weight down for a while. The world can wait while you take care of yourself.'],
 happy:['When you are happy','Keep this moment. I hope you get a hundred more reasons to smile, and I hope I get to hear about every one of them.']
};
document.querySelectorAll('.letter').forEach(button=>button.addEventListener('click',()=>{
 const [title,body]=letters[button.dataset.letter];
 document.getElementById('letter-title').textContent=title;
 document.getElementById('letter-text').textContent=body;
 document.getElementById('letter-panel').hidden=false;
 document.getElementById('letter-panel').scrollIntoView({behavior:'smooth',block:'center'});
}));
document.getElementById('close-letter').addEventListener('click',()=>document.getElementById('letter-panel').hidden=true);
const song=document.getElementById('song'), musicButton=document.getElementById('music-toggle');
musicButton.addEventListener('click',async()=>{if(song.paused){try{await song.play();musicButton.textContent='Ⅱ Pause our song'}catch(_){musicButton.textContent='Add song file first'}}else{song.pause();musicButton.textContent='♫ Play our song'}});
