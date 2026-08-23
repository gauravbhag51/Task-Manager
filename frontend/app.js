const titleInput = document.querySelector("#title-input")
const descriptionInput = document.querySelector("#description-input");
const addTaskButton = document.querySelector("#add-task-button");
const taskList = document.querySelector("#task-list");

let tasks = [];

const renderTasks = ()=>{

    taskList.replaceChildren();

    tasks.forEach(task=>{
        const li = document.createElement("li");
        li.className = "task";

        const heading = document.createElement("h4");
        heading.textContent = `${task.title} (${task.status})`;

        const description = document.createElement("p");
        description.textContent = task.description || "No description";

        const taskInfo = document.createElement("div");
        taskInfo.className = "task-info"
        taskInfo.append(heading, description)

        const startButton = document.createElement("button");
        startButton.textContent = task.status === "pending" ? "Start" : "Complete";
        startButton.dataset.action = "advance";
        startButton.dataset.id = task.id;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = task.id;

        const taskButtons = document.createElement("div");
        taskButtons.className = "task-buttons";
        taskButtons.append(startButton, deleteButton)

        li.append(taskInfo, taskButtons);
        taskList.append(li);
    })
    
}

addTaskButton.addEventListener("click",()=>{
    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();

    if(!title) {
        alert("Please enter title");
        titleInput.focus()
        return;
    }

    const task = {
        id:`${tasks.length}`,
        title,
        description,
        status:"pending"
    }
    tasks.push(task);

    // update the list to show task
    renderTasks()

    titleInput.value = "";
    descriptionInput.value = "";
    titleInput.focus();
})

taskList.addEventListener("click",(event)=>{
    const button = event.target.closest("button[data-action]")
    if(!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;


    if( action === "delete"){
        tasks = tasks.filter(task=>task.id !== id)
    }

    if( action === "advance"){
        const task = tasks.find(task => task.id === id)
        task.status = task.status === "pending" ? "started" : "completed";
    }
    renderTasks()

})

