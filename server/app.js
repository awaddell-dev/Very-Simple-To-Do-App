const express = require('express');
const morgan = require('morgan');

const app = express();

// middleware for logging requests and parsing JSON
app.use(morgan('dev'));
app.use(express.json());

// in-memory data (mock database)
let todoItems = [
  { todoItemId: 0, name: 'an item', priority: 3, completed: false },
  { todoItemId: 1, name: 'another item', priority: 2, completed: false },
  { todoItemId: 2, name: 'a done item', priority: 1, completed: true }
];

// track server start time for uptime
const startTime = Date.now();

// validate incoming todo data
function isValidTodo(body) {
  return (
    typeof body.name === 'string' &&
    typeof body.priority === 'number' &&
    typeof body.completed === 'boolean'
  );
}

// root route to check server status
app.get('/', (req, res) => {
  const uptime = Math.floor((Date.now() - startTime) / 1000);
  res.status(200).json({ status: 'ok', uptime });
});

// return all todo items
app.get('/api/TodoItems', (req, res) => {
  res.status(200).json(todoItems);
});

// return a single todo item by id
app.get('/api/TodoItems/:id', (req, res) => {
  const id = Number(req.params.id);
  const item = todoItems.find(todo => todo.todoItemId === id);

  if (!item) {
    return res.status(404).json({ error: 'Todo item not found' });
  }

  res.status(200).json(item);
});

// create a new todo item
app.post('/api/TodoItems', (req, res) => {
  if (!isValidTodo(req.body)) {
    return res.status(400).json({ error: 'Invalid data format' });
  }

  const newItem = req.body;
  todoItems.push(newItem);

  res.status(201).json(newItem);
});

// delete a todo item by id
app.delete('/api/TodoItems/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = todoItems.findIndex(todo => todo.todoItemId === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Todo item not found' });
  }

  const deletedItem = todoItems.splice(index, 1)[0];
  res.status(200).json(deletedItem);
});

// replace an entire todo item
app.put('/api/TodoItems/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = todoItems.findIndex(todo => todo.todoItemId === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Todo item not found' });
  }

  if (!isValidTodo(req.body)) {
    return res.status(400).json({ error: 'Invalid data format' });
  }

  const updatedItem = {
    todoItemId: id,
    name: req.body.name,
    priority: req.body.priority,
    completed: req.body.completed
  };

  todoItems[index] = updatedItem;
  res.status(200).json(updatedItem);
});

// partially update a todo item
app.patch('/api/TodoItems/:id', (req, res) => {
  const id = Number(req.params.id);
  const item = todoItems.find(todo => todo.todoItemId === id);

  if (!item) {
    return res.status(404).json({ error: 'Todo item not found' });
  }

  if (req.body.name !== undefined) {
    item.name = req.body.name;
  }

  if (req.body.priority !== undefined) {
    item.priority = req.body.priority;
  }

  if (req.body.completed !== undefined) {
    item.completed = req.body.completed;
  }

  res.status(200).json(item);
});

// return only completed items
app.get('/api/TodoItems/complete', (req, res) => {
  const completedItems = todoItems.filter(todo => todo.completed === true);
  res.status(200).json(completedItems);
});

// return only incomplete items
app.get('/api/TodoItems/incomplete', (req, res) => {
  const incompleteItems = todoItems.filter(todo => todo.completed === false);
  res.status(200).json(incompleteItems);
});

// global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
