const chatBox = document.getElementById("chat-box");
const input = document.getElementById("user-input");
const typingIndicator = document.getElementById("typing-indicator");
const clearBtn = document.getElementById("clear-chat");

// Scroll to bottom
function scrollBottom() {
    chatBox.scrollTop = chatBox.scrollHeight;
}

// Add Message
function addMessage(type, text) {

    const messageDiv = document.createElement("div");
    messageDiv.className = `${type}-message`;

    const avatar = document.createElement("div");
    avatar.className = "avatar";

    avatar.textContent = type === "bot" ? "🤖" : "👤";

    const bubble = document.createElement("div");
    bubble.className = "message";

    if(type==="bot"){
        bubble.innerHTML = marked.parse(text);

        // Copy Button
        const copyBtn = document.createElement("button");
        copyBtn.textContent = "📋 Copy";
        copyBtn.className = "copy-btn";

        copyBtn.onclick = () => {
            navigator.clipboard.writeText(text);
            copyBtn.textContent = "✅ Copied";

            setTimeout(()=>{
                copyBtn.textContent="📋 Copy";
            },1500);
        };

        bubble.appendChild(document.createElement("br"));
        bubble.appendChild(copyBtn);
    }
    else{
        bubble.innerHTML = text;
    }

    if(type==="bot"){
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(bubble);
    }
    else{
        messageDiv.appendChild(bubble);
        messageDiv.appendChild(avatar);
    }

    chatBox.appendChild(messageDiv);

    scrollBottom();
}

// Send Message
async function sendMessage(){

    const message = input.value.trim();

    if(message==="") return;

    addMessage("user",message);

    input.value="";

    typingIndicator.classList.remove("hidden");

    scrollBottom();

    try{

        const response = await fetch("/chat",{

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({
                message:message
            })

        });

        const data = await response.json();

        typingIndicator.classList.add("hidden");

        addMessage("bot",data.reply);

    }

    catch(error){

        typingIndicator.classList.add("hidden");

        addMessage("bot","❌ Unable to connect to Gemini API.");

    }

}

// Enter Key
input.addEventListener("keypress",function(e){

    if(e.key==="Enter"){

        sendMessage();

    }

});

// Clear Chat
clearBtn.addEventListener("click", async () => {

    if(confirm("Clear chat?")){

        await fetch("/clear",{
            method:"POST"
        });

        chatBox.innerHTML=`
        <div class="bot-message">
            <div class="avatar">🤖</div>

            <div class="message">
                Hello 👋<br><br>
                I'm your AI Assistant.<br>
                Ask me anything!
            </div>
        </div>
        `;

    }

});