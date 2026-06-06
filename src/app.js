const express = require('express');
const employeeRoutes = require('./routes/employeeRoutes');

const app = express();

app.use(express.json());

app.get('/', (_req, res) => {
    res.status(200).json({ message : 'Employee API running without ORM'});
})

app.use('/employees', employeeRoutes);

app.use((_req, res) => {
    res.status(404).json({ message : 'Route not found'});
});

module.exports = app;