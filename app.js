(() => {
 const $ = s => document.querySelector(s);
 const bank = window.QUESTION_BANK || [];
 const statsKey = "epsTopikStatsV1";
 let stats = JSON.parse(localStorage.getItem(statsKey) || '{"done":0,"correct":0,"sessions":0}');
 let questions = [], index = 0, selected = null, checked = false, correctCount = 0, mode = "practice", timer = null, seconds = 40*60;
 const modal = $("#quizModal"), content = $("#quizContent");
 function saveStats(){localStorage.setItem(statsKey,JSON.stringify(stats));renderStats()}
 function renderStats(){
   $("#totalDone").textContent=stats.done;
   $("#accuracy").textContent=stats.done?Math.round(stats.correct/stats.done*100)+"%":"—";
   $("#sessions").textContent=stats.sessions;
 }
 function openQuiz(list, quizMode){
   questions=list; index=0; selected=null; checked=false; correctCount=0; mode=quizMode;
   modal.classList.remove("hidden");
   if(timer) clearInterval(timer);
   if(mode==="exam"){seconds=questions.length*60;timer=setInterval(()=>{seconds--;if(seconds<=0){finish();return;}const el=$("#timer");if(el)el.textContent=formatTime(seconds)},1000)}
   renderQuestion();
 }
 function formatTime(s){return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
 function renderQuestion(){
   if(index>=questions.length){finish();return}
   const q=questions[index];selected=null;checked=false;
   content.innerHTML=`<div class="quiz-meta"><span>${window.CATEGORY_LABELS[q.category]||"Campuran"} · ${index+1} dari ${questions.length}</span><b id="timer">${mode==="exam"?formatTime(seconds):"Mode belajar"}</b></div>
   <div class="question-text">${escapeHTML(q.question)}</div><div class="question-translation">${escapeHTML(q.translation||"")}</div>
   ${q.audio?`<audio controls src="${escapeHTML(q.audio)}"></audio>`:""}
   <div class="answer-list">${q.options.map((o,i)=>`<button class="answer-option" data-answer="${i}">${"ABCD"[i]}. ${escapeHTML(o)}</button>`).join("")}</div>
   <div id="feedback"></div><div class="quiz-actions"><button class="btn btn-ghost" id="quitQuiz">Keluar</button><button class="btn btn-primary" id="checkAnswer">Periksa jawaban</button><button class="btn btn-primary hidden" id="nextQuestion">${index===questions.length-1?"Lihat hasil":"Soal berikutnya →"}</button></div>`;
   content.querySelectorAll("[data-answer]").forEach(b=>b.addEventListener("click",()=>{if(checked)return;selected=Number(b.dataset.answer);content.querySelectorAll(".answer-option").forEach(x=>x.classList.toggle("selected",x===b))}));
   $("#checkAnswer").addEventListener("click",checkAnswer);
   $("#nextQuestion").addEventListener("click",()=>{index++;renderQuestion()});
   $("#quitQuiz").addEventListener("click",()=>{if(confirm("Keluar dari sesi latihan? Progres sesi ini tidak dihitung."))closeQuiz()});
 }
 function checkAnswer(){
   if(selected===null){$("#feedback").innerHTML='<p class="muted">Pilih salah satu jawaban terlebih dahulu.</p>';return}
   checked=true;const q=questions[index],ok=selected===q.answer;if(ok)correctCount++;
   stats.done++;if(ok)stats.correct++;saveStats();
   content.querySelectorAll("[data-answer]").forEach((b,i)=>{if(i===q.answer)b.classList.add("correct");else if(i===selected)b.classList.add("wrong")});
   const vocab=(q.vocabulary||[]).map(v=>`<li><b>${escapeHTML(v[0])}</b> — ${escapeHTML(v[1])}</li>`).join("");
   $("#feedback").innerHTML=`<div class="explanation"><b>${ok?"Tepat! ✓":"Belum tepat."} Jawaban: ${"ABCD"[q.answer]}</b><p>${escapeHTML(q.explanation||"Belum ada pembahasan untuk soal ini.")}</p>${vocab?`<b>Kosakata:</b><ul>${vocab}</ul>`:""}</div>`;
   $("#checkAnswer").classList.add("hidden");$("#nextQuestion").classList.remove("hidden");
 }
 function finish(){
   if(timer){clearInterval(timer);timer=null}
   stats.sessions++;saveStats();
   const pct=Math.round(correctCount/questions.length*100);
   content.innerHTML=`<div style="text-align:center;padding:35px 10px"><span class="eyebrow">SESI SELESAI</span><div class="result-score">${correctCount} / ${questions.length}</div><h2 style="color:var(--green)">Latihan selesai!</h2><p class="muted">Akurasi sesi ini ${pct}%. Terus berlatih dan pelajari soal yang belum tepat.</p><button class="btn btn-primary" id="doneBtn">Kembali ke beranda</button></div>`;
   $("#doneBtn").addEventListener("click",closeQuiz);
 }
 function closeQuiz(){if(timer)clearInterval(timer);timer=null;modal.classList.add("hidden")}
 function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
 function startCategory(cat){const list=bank.filter(q=>q.category===cat);if(!list.length)return alert("Belum ada soal untuk kategori ini.");openQuiz(list,"practice")}
 document.querySelectorAll("[data-category]").forEach(b=>b.addEventListener("click",()=>startCategory(b.dataset.category)));
 $("#startTryout").addEventListener("click",()=>openQuiz([...bank].sort(()=>Math.random()-.5),"exam"));
 $("#closeQuiz").addEventListener("click",closeQuiz);
 $("#mobileMenu").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
 $("#mainNav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("open")));
 renderStats();
})();