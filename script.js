const sendBtn = document.getElementById("send-btn");
const userInput = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
const faqs = document.querySelectorAll(".faq");
const themeToggle = document.getElementById("theme-toggle");
const voiceBtn = document.getElementById("voice-btn");

// ================= ADD MESSAGE =================
function addMessage(text, sender) {

    const message = document.createElement("div");

    message.classList.add("message", sender);

    message.innerHTML = text;

    chatBox.appendChild(message);

    chatBox.scrollTop = chatBox.scrollHeight;
}

// ================= BOT REPLY =================
async function botReply(userText) {

    // Typing animation
    const typing = document.createElement("div");

    typing.classList.add("message", "bot");

    typing.innerHTML = "Typing...";

    chatBox.appendChild(typing);

    chatBox.scrollTop = chatBox.scrollHeight;

    // ================= API KEY =================
    const API_KEY = "YOUR_API_KEY";
    // ===========================================

    try {

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: userText
                                }
                            ]
                        }
                    ]
                })
            }
        );

        const data = await response.json();

        // Remove typing animation
        typing.remove();

        console.log(data);

        // ================= CHECK RESPONSE =================
        if (
            data &&
            data.candidates &&
            data.candidates.length > 0 &&
            data.candidates[0].content &&
            data.candidates[0].content.parts &&
            data.candidates[0].content.parts.length > 0
        ) {

            const botText =
                data.candidates[0].content.parts[0].text;

            addMessage(botText, "bot");

        } else if (data.error) {

            addMessage(
                "API Error: " + data.error.message,
                "bot"
            );

        } else {

            addMessage(
                "No response from AI.",
                "bot"
            );
        }

    } catch (error) {

        // Remove typing animation
        typing.remove();

        addMessage(
            "Error connecting to AI.",
            "bot"
        );

        console.log("Error:", error);
    }
}

// ================= SEND BUTTON =================
sendBtn.addEventListener("click", () => {

    const text = userInput.value.trim();

    if (text === "") return;

    addMessage(text, "user");

    botReply(text);

    userInput.value = "";
});

// ================= ENTER KEY =================
userInput.addEventListener("keypress", (e) => {

    if (e.key === "Enter") {

        sendBtn.click();
    }
});

// ================= FAQ BUTTONS =================
faqs.forEach((faq) => {

    faq.addEventListener("click", () => {

        const text = faq.innerText;

        addMessage(text, "user");

        botReply(text);
    });
});

// ================= THEME TOGGLE =================
themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark-mode");

    const icon = themeToggle.querySelector("i");

    if (document.body.classList.contains("dark-mode")) {

        icon.classList.remove("fa-moon");

        icon.classList.add("fa-sun");

    } else {

        icon.classList.remove("fa-sun");

        icon.classList.add("fa-moon");
    }
});

// ================= VOICE INPUT =================
const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

if (SpeechRecognition) {

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";

    recognition.continuous = false;

    recognition.interimResults = false;

    // Start voice recognition
    voiceBtn.addEventListener("click", () => {

        recognition.start();
    });

    // Voice result
    recognition.onresult = (event) => {

        const transcript =
            event.results[0][0].transcript;

        userInput.value = transcript;
    };

    // Voice error handling
    recognition.onerror = (event) => {

        console.log(
            "Speech Recognition Error:",
            event.error
        );
    };

} else {

    // Hide microphone button if unsupported
    voiceBtn.style.display = "none";
}