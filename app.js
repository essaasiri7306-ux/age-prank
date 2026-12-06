const video = document.querySelector("#video");
const canvas = document.querySelector("#canvas");
const preview = document.querySelector("#preview");
const placeholder = document.querySelector("#placeholder");
const startBtn = document.querySelector("#startCamera");
const takeBtn = document.querySelector("#takePhoto");
const retakeBtn = document.querySelector("#retake");
const sendBtn = document.querySelector("#sendPhoto");
const consent = document.querySelector("#consent");
const status = document.querySelector("#status");
const result = document.querySelector("#result");
let stream = null;
let photoBlob = null;

function updateSendState() {
  sendBtn.disabled = !(photoBlob && consent.checked);
}
consent.addEventListener("change", updateSendState);

startBtn.addEventListener("click", async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
    video.srcObject = stream;
    video.hidden = false;
    preview.hidden = true;
    placeholder.hidden = true;
    takeBtn.disabled = false;
    status.textContent = "الكاميرا تعمل. التقط الصورة عندما تكون مستعدًا.";
  } catch {
    status.textContent = "لم يتم منح إذن الكاميرا أو أن المتصفح لا يدعمها.";
  }
});

takeBtn.addEventListener("click", () => {
  if (!stream) return;
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video, 0, 0);
  canvas.toBlob(blob => {
    photoBlob = blob;
    preview.src = URL.createObjectURL(blob);
    preview.hidden = false;
    video.hidden = true;
    takeBtn.disabled = true;
    retakeBtn.hidden = false;
    status.textContent = "هذه معاينة صورتك. لن تُرسل إلا إذا وافقت وضغطت زر الإرسال.";
    updateSendState();
  }, "image/jpeg", 0.88);
});

retakeBtn.addEventListener("click", () => {
  photoBlob = null;
  preview.hidden = true;
  video.hidden = false;
  retakeBtn.hidden = true;
  takeBtn.disabled = false;
  updateSendState();
  status.textContent = "يمكنك التقاط صورة جديدة.";
});

sendBtn.addEventListener("click", async () => {
  if (!photoBlob || !consent.checked) return;
  sendBtn.disabled = true;
  status.textContent = "جارٍ إرسال الصورة...";
  const data = new FormData();
  data.append("photo", photoBlob, "photo.jpg");
  data.append("consent", "yes");
  try {
    const response = await fetch("/send-photo", { method: "POST", body: data });
    const body = await response.json();
    if (!response.ok || !body.ok) throw new Error(body.error || "تعذر الإرسال");
    status.textContent = "تم إرسال الصورة إلى تيليجرام.";
  } catch (error) {
    status.textContent = "لم يتم الإرسال: " + error.message;
    updateSendState();
  }
});

document.querySelector("#takePhoto").addEventListener("click", () => {
  result.hidden = false;
  const age = [100, 117, 250, 666, 1000][Math.floor(Math.random() * 5)];
  document.querySelector("#age").textContent = `عمرك المتوقع: ${age} سنة!`;
  document.querySelector("#reveal").textContent =
    age >= 666 ? "لحظة... فيه جني عجوز وراك؟!" : "النتيجة عشوائية تمامًا. لا تأخذها بجدية!";
});

window.addEventListener("beforeunload", () => {
  if (stream) stream.getTracks().forEach(track => track.stop());
});