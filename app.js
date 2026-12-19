const icons = ["🌷","🍓","🦋","🍑","🌙","🍄","🪻","🍒"];
const board = document.querySelector("#board"), movesEl = document.querySelector("#moves"), timeEl = document.querySelector("#time");
const level = document.querySelector("#level"), dialog = document.querySelector("#win");
let first=null, lock=false, moves=0, matched=0, seconds=0, timer=null, started=false, totalPairs=6;

function clock(){const m=String(Math.floor(seconds/60)).padStart(2,"0"),s=String(seconds%60).padStart(2,"0");timeEl.textContent=`${m}:${s}`}
function startClock(){if(!started){started=true;timer=setInterval(()=>{seconds++;clock()},1000)}}
function reset(){clearInterval(timer);timer=null;started=false;seconds=0;moves=0;matched=0;first=null;lock=false;totalPairs=Number(level.value)/2;movesEl.textContent="0";clock();board.innerHTML="";
 const deck=[...icons.slice(0,totalPairs),...icons.slice(0,totalPairs)].sort(()=>Math.random()-.5);
 deck.forEach((symbol,i)=>{const card=document.createElement("button");card.className="card";card.type="button";card.setAttribute("aria-label",`Hidden card ${i+1}`);card.dataset.symbol=symbol;card.innerHTML='<span class="symbol"></span>';card.querySelector(".symbol").textContent=symbol;card.addEventListener("click",()=>flip(card));board.append(card)});
 board.style.gridTemplateColumns=`repeat(${totalPairs===4?4:4}, minmax(0,1fr))`;
}
function flip(card){if(lock||card.classList.contains("flipped")||card.classList.contains("matched"))return;startClock();card.classList.add("flipped");if(!first){first=card;return}moves++;movesEl.textContent=moves;
 if(first.dataset.symbol===card.dataset.symbol){first.classList.add("matched");card.classList.add("matched");first=null;matched++;if(matched===totalPairs){clearInterval(timer);document.querySelector("#result").textContent=`You finished in ${moves} moves and ${seconds} seconds.`;dialog.showModal()}}
 else{lock=true;const previous=first;first=null;setTimeout(()=>{previous.classList.remove("flipped");card.classList.remove("flipped");lock=false},750)}
}
async function loadScores(){const list=document.querySelector("#scores");try{const res=await fetch("/api/scores");if(!res.ok)throw Error();const scores=await res.json();list.innerHTML=scores.length?scores.map(s=>`<li><strong>${escapeHtml(s.name)}</strong> — ${s.moves} moves · ${s.seconds}s</li>`).join(""):"<li>No scores yet — be the first!</li>"}catch{list.innerHTML="<li>Scores are unavailable right now.</li>"}}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
document.querySelector("#restart").addEventListener("click",reset);level.addEventListener("change",reset);document.querySelector("#refresh").addEventListener("click",loadScores);
document.querySelector("#close").addEventListener("click",()=>{dialog.close();reset()});
document.querySelector("#save").addEventListener("click",async()=>{const name=document.querySelector("#player").value.trim()||"Player";try{const res=await fetch("/api/scores",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,moves,seconds})});if(!res.ok)throw Error();await loadScores();dialog.close();reset()}catch{alert("Could not save your score. Please try again.")}});
reset();loadScores();
