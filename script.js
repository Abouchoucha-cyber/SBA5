const form = document.getElementById("post-form");
const titleField = document.getElementById("post-title");
const textField = document.getElementById("post-content");
const titleMessage = document.getElementById("title-error");
const textMessage = document.getElementById("content-error");
const submitButton = document.getElementById("submit-btn");
const cancelButton = document.getElementById("cancel-btn");
const formHeading = document.getElementById("form-heading");
const postList = document.getElementById("posts-container");
const emptyMessage = document.getElementById("no-posts");
// grabbing elements


//searched up how to use local storage helpers


const STORAGE_KEY = "blogPosts";

function loadFromStorage() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved === null) {
    return [];
  }

  try {
    return JSON.parse(saved);
  } catch {
    return [];
  }
}

let blogPosts = loadFromStorage();
let postBeingEdited = null;

//small Helpers that change things to capital and such
function capitalize(str) {
  if (typeof str !== "string") return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

//making a button with text and classes
function createButton(text, classes) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.className = classes;
  return button;
}

//making validation functions
function validateTitle(title) {
  if (!title || title.trim() === "") {
    return "Title is required.";
  }
  return "";
}

function validateContent(content) {
  if (!content || content.trim() === "") {
    return "Content is required.";
  }
  return "";
}


//builds one post card and gives it back
function buildPostCard(post) {
  const card = document.createElement("div");
  card.className = "post-card bg-white rounded-xl shadow p-6 text-center";
  card.dataset.id = post.id; // remembers which post this card is

  const title = document.createElement("h3");
  title.className = "text-2xl font-bold mb-2";
  title.textContent = capitalize(post.title);
  card.appendChild(title);

  const content = document.createElement("p");
  content.className = "text-gray-700 mb-2 whitespace-pre-wrap";
  content.textContent = post.content;
  card.appendChild(content);

  const date = document.createElement("small");
  date.className = "block text-sm text-gray-400 mb-4";
  if (post.edited) {
    date.textContent = "Edited: " + post.date;
  } else {
    date.textContent = "Posted: " + post.date;
  }
  card.appendChild(date);

  const buttonRow = document.createElement("div");
  buttonRow.className = "flex justify-center gap-2";

  const editButton = createButton(
    "Edit",
    "btn-edit bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg"
  );
  const deleteButton = createButton(
    "Delete",
    "btn-delete bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded-lg"
  );

  buttonRow.appendChild(editButton);
  buttonRow.appendChild(deleteButton);
  card.appendChild(buttonRow);

  return card;
}

//clears the list and shows every post again
function renderPosts() {
  postList.innerHTML = "";

  for (const post of blogPosts) {
    const postCard = buildPostCard(post);
    postList.appendChild(postCard);
  }

  // hide "No posts yet." when there are posts
  if (blogPosts.length > 0) {
    emptyMessage.classList.add("hidden");
  } else {
    emptyMessage.classList.remove("hidden");
  }
}

//adds a brand new post to the top of the list
function addPost(title, content) {
  const newPost = {
    id: Date.now().toString(),
    title: title,
    content: content,
    date: new Date().toLocaleString(),
    edited: false
  };
  blogPosts.unshift(newPost);
  localStorage.setItem("blogPosts", JSON.stringify(blogPosts));
  renderPosts();
}

//removes a post by its ID
function removePost(postId) {
  blogPosts = blogPosts.filter(post => post.id !== postId);
  localStorage.setItem("blogPosts", JSON.stringify(blogPosts));
  renderPosts();
}

//changes a post that already exists
function updatePost(postId, title, content) {
  const post = blogPosts.find(post => post.id === postId);

  if (post) {
    post.title = title;
    post.content = content;
    post.date = new Date().toLocaleString();
    post.edited = true;
  }

  localStorage.setItem("blogPosts", JSON.stringify(blogPosts));
  renderPosts();
}

//puts a post into the form so it can be edited
function startEditing(postId) {
  const post = blogPosts.find(post => post.id === postId);

  titleField.value = post.title;
  textField.value = post.content;
  titleMessage.textContent = "";
  textMessage.textContent = "";

  postBeingEdited = postId;
  formHeading.textContent = "Edit Post";
  submitButton.textContent = "Save Changes";
  submitButton.classList.remove("bg-blue-600", "hover:bg-blue-700");
  submitButton.classList.add("bg-green-600", "hover:bg-green-700");

  titleField.focus();
}

//empties the form and goes back to "create" mode
function clearForm() {
  form.reset();
  titleMessage.textContent = "";
  textMessage.textContent = "";

  postBeingEdited = null;
  formHeading.textContent = "Create a New Post";
  submitButton.textContent = "Publish Post";
  submitButton.classList.remove("bg-green-600", "hover:bg-green-700");
  submitButton.classList.add("bg-blue-600", "hover:bg-blue-700");
}

//when the form is submitted
form.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from refreshing

  const title = titleField.value.trim();
  const content = textField.value.trim();

  const titleError = validateTitle(title);
  const contentError = validateContent(content);

  titleMessage.textContent = titleError;
  textMessage.textContent = contentError;

  if (titleError !== "" || contentError !== "") {
    return; // something is missing, stop here
  }

  if (postBeingEdited === null) {
    addPost(title, content);
  } else {
    updatePost(postBeingEdited, title, content);
  }

  clearForm();
});

//Reset button
cancelButton.addEventListener("click", clearForm);

//one listener for both Edit and Delete buttons
postList.addEventListener("click", function (event) {
  const clicked = event.target;
  const card = clicked.closest(".post-card");

  if (!card) {
    return; // didn't click on a post
  }

  const postId = card.dataset.id;

  if (clicked.classList.contains("btn-delete")) {
    if (postBeingEdited === postId) {
      clearForm(); // deleting the post we're editing
    }
    removePost(postId);
  }

  if (clicked.classList.contains("btn-edit")) {
    startEditing(postId);
  }
});

//show saved posts when the page opens
renderPosts();