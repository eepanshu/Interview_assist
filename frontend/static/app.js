// Agentic AI Interview Assistant - Clean JS
// All logic is inside DOMContentLoaded to ensure elements exist

document.addEventListener('DOMContentLoaded', () => {
  // DOM elements
  const uploadSection = document.getElementById('upload-section');
  const interviewSection = document.getElementById('interview-section');
  const resumeUpload = document.getElementById('resume-upload');
  const startInterviewBtn = document.getElementById('start-interview');
  const aiAnswers = document.getElementById('ai-answers');
  const chatInput = document.getElementById('chat-input');
  const sendBtn = document.getElementById('send-btn');
  const screenVideo = document.getElementById('screen-video');
  const shareScreenBtn = document.getElementById('share-screen-btn');
  const transcriptDiv = document.getElementById('transcript');
  const sendTranscriptBtn = document.getElementById('send-transcript-btn');
  const imageBtn = document.getElementById('image-btn');
  const chatImage = document.getElementById('chat-image');
  const imagePreview = document.getElementById('image-preview');

  let transcriptText = '';
  let mediaRecorder;
  let audioChunks = [];
  let transcriptTimeout = null;
  let imageFile = null;

  // Resume upload
  resumeUpload.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('resume', file);
    const res = await fetch('/api/upload_resume', {
      method: 'POST',
      body: formData
    });
    const data = await res.json();
    alert(data.status || 'Resume uploaded!');
  };

  // Start Interview button
  startInterviewBtn.onclick = async () => {
    if (!resumeUpload.files[0]) {
      alert('Please upload your resume first.');
      return;
    }
    uploadSection.classList.add('hidden');
    interviewSection.classList.remove('hidden');
    // Start screen share
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
        screenVideo.srcObject = stream;
      }
    } catch (err) {
      alert('Screen share failed: ' + err.message);
    }
    // Start mic transcript automatically
    if (micBtn) {
      micBtn.click();
    }
  };

  // Share Screen button
  shareScreenBtn.onclick = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      alert('Screen sharing not supported.');
      return;
    }
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    screenVideo.srcObject = stream;
  };

  // Live transcript (microphone) logic
  transcriptDiv.textContent = 'Click the mic below to start live transcript.';
  const micBtn = document.createElement('button');
  micBtn.textContent = '🎤 Start Mic Transcript';
  micBtn.className = 'bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition mt-2';
  transcriptDiv.parentNode.insertBefore(micBtn, transcriptDiv.nextSibling);
  micBtn.onclick = async () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
      micBtn.textContent = '🎤 Start Mic Transcript';
      return;
    }
    if (!navigator.mediaDevices) {
      alert('Microphone not supported.');
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];
    transcriptDiv.textContent = 'Listening...';
    mediaRecorder.ondataavailable = e => audioChunks.push(e.data);
    mediaRecorder.onstop = async () => {
      transcriptDiv.textContent = 'Transcribing...';
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      const formData = new FormData();
      formData.append('audio', audioBlob, 'audio/webm');
      const res = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      transcriptText = data.transcript || 'No transcript.';
      transcriptDiv.textContent = transcriptText;
      // Clear transcript after 2 minutes
      if (transcriptTimeout) clearTimeout(transcriptTimeout);
      transcriptTimeout = setTimeout(() => {
        transcriptText = '';
        transcriptDiv.textContent = '';
      }, 2 * 60 * 1000);
    };
    mediaRecorder.start();
    micBtn.textContent = '⏹️ Stop Mic Transcript';
  };

  // Send transcript to AI for answer
  sendTranscriptBtn.onclick = async () => {
    if (!transcriptText) {
      alert('No transcript to send.');
      return;
    }
    aiAnswers.innerHTML += `<div class='mb-2'><span class='inline-block bg-blue-100 px-3 py-1 rounded'>[Transcript] ${transcriptText}</span></div>`;
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: transcriptText })
    });
    const data = await res.json();
    aiAnswers.innerHTML += `<div class='mb-2'><span class='inline-block bg-green-100 px-3 py-1 rounded'>${data.reply}</span></div>`;
    aiAnswers.scrollTop = aiAnswers.scrollHeight;
  };

  // Image upload logic for chat
  imageBtn.onclick = () => chatImage.click();
  chatImage.onchange = (e) => {
    imageFile = e.target.files[0];
    if (imageFile) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        imagePreview.src = ev.target.result;
        imagePreview.classList.remove('hidden');
      };
      reader.readAsDataURL(imageFile);
    } else {
      imagePreview.classList.add('hidden');
      imagePreview.src = '';
    }
  };

  // Chat input for AI answers (with image support)
  sendBtn.onclick = async () => {
    const msg = chatInput.value.trim();
    if (!msg && !imageFile) return;
    aiAnswers.innerHTML += `<div class='mb-2 text-right'><span class='inline-block bg-blue-200 px-3 py-1 rounded'>${msg}${imageFile ? ' [image]' : ''}</span></div>`;
    chatInput.value = '';
    imagePreview.classList.add('hidden');
    let res, data;
    if (imageFile) {
      const formData = new FormData();
      formData.append('message', msg);
      formData.append('image', imageFile);
      res = await fetch('/api/chat', {
        method: 'POST',
        body: formData
      });
    } else {
      res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg })
      });
    }
    data = await res.json();
    aiAnswers.innerHTML += `<div class='mb-2'><span class='inline-block bg-green-100 px-3 py-1 rounded'>${data.reply}</span></div>`;
    aiAnswers.scrollTop = aiAnswers.scrollHeight;
    imageFile = null;
  };
});

