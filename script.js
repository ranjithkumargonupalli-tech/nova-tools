/**
 * Nova Chatbot Frontend Script
 * Peace — this script handles:
 *  - Fetching tool data from backend APIs
 *  - Rendering tool cards dynamically
 *  - Adding loading states and error handling
 *  - Providing a simple chatbot placeholder
 *  - Ensuring smooth UX with retries and fallbacks
 */

// Utility: create DOM element with classes
function createElement(tag, className, innerHTML = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (innerHTML) el.innerHTML = innerHTML;
  return el;
}

// Show loading spinner
function showLoading(containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <p>Loading tools, please wait...</p>
    </div>
  `;
}

// Show error message
function showError(containerId, message) {
  const container = document.getElementById(containerId);
  container.innerHTML = `
    <div class="error">
      <p>⚠️ ${message}</p>
      <button class="btn retry-btn" onclick="retryLoad('${containerId}')">Retry</button>
    </div>
  `;
}

// Retry logic
function retryLoad(containerId) {
  if (containerId.includes("student")) {
    loadTools("/api/tools/student", containerId);
  } else if (containerId.includes("teacher")) {
    loadTools("/api/tools/teacher", containerId);
  } else {
    loadTools("/api/tools/others", containerId);
  }
}

// Render tool cards
function renderTools(tools, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = ""; // clear loading/error
  tools.forEach(tool => {
    const card = createElement("div", "tool-card");
    card.innerHTML = `
      <h2>${tool.name}</h2>
      <p>${tool.description}</p>
      <a href="${tool.url}" target="_blank" class="btn">Open</a>
    `;
    container.appendChild(card);
  });
}

// Load tools with error handling
async function loadTools(endpoint, containerId) {
  showLoading(containerId);
  try {
    const response = await fetch(endpoint);
    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }
    const tools = await response.json();
    if (!Array.isArray(tools) || tools.length === 0) {
      throw new Error("No tools available at the moment.");
    }
    renderTools(tools, containerId);
  } catch (err) {
    console.error("Error loading tools:", err);
    showError(containerId, "Failed to load tools. Please try again.");
  }
}

/* -------------------------------
   Chatbot Placeholder Functions
--------------------------------*/

// Attach chatbot send button
function initChatbot(chatbotId) {
  const chatbot = document.getElementById(chatbotId);
  if (!chatbot) return;

  const textarea = chatbot.querySelector("textarea");
  const button = chatbot.querySelector("button");

  button.addEventListener("click", () => {
    const query = textarea.value.trim();
    if (!query) {
      alert("Please type a question before sending.");
      return;
    }
    simulateChatResponse(chatbot, query);
    textarea.value = "";
  });
}

// Simulate chatbot response (placeholder)
function simulateChatResponse(chatbot, query) {
  const responseBox = chatbot.querySelector(".chat-response");
  if (!responseBox) {
    const newBox = createElement("div", "chat-response");
    chatbot.appendChild(newBox);
    simulateChatResponse(chatbot, query);
    return;
  }

  responseBox.innerHTML = `
    <p><strong>You:</strong> ${query}</p>
    <p><strong>Nova:</strong> This is a placeholder response. 
    In production, connect this to your backend AI API.</p>
  `;
}

/* -------------------------------
   Initialization per page
--------------------------------*/

// Detect page type by body data attribute or URL
document.addEventListener("DOMContentLoaded", () => {
  const path = window.location.pathname;

  if (path.includes("student")) {
    loadTools("/api/tools/student", "tools-container");
    initChatbot("student-chatbot");
  } else if (path.includes("teacher")) {
    loadTools("/api/tools/teacher", "tools-container");
    initChatbot("teacher-chatbot");
  } else if (path.includes("others")) {
    loadTools("/api/tools/others", "tools-container");
    initChatbot("others-chatbot");
  }
});