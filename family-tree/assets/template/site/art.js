// Drawings for the stories, flat woodcuts in drawings/. They illustrate; they are not records.
const ART=(k,alt)=>!k?'<span class="ingen"></span>':`<img class="tegn" src="drawings/${ART.f?.[k]||k}" width="1600" height="900" loading="lazy" alt="{{t:drawing}}: ${String(alt).replace(/[<>&"]/g,'')}">`;
